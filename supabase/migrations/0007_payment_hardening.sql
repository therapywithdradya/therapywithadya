-- Payment hardening. Apply after 0006_card_tone.sql, BEFORE deploying the code that uses it.
-- Safe for the code that is already deployed: new arguments have defaults and
-- existing jsonb keys are unchanged. No rows are modified.
--
-- 1. cancel_reason gains 'payment_failed' (checkout failed or was closed).
-- 2. release_pending_booking frees a slot immediately.
-- 3. confirm_booking_payment gains p_slot_free and returns 'notify', which is true
--    only the first time a payment needs the practitioner's attention.
-- 4. get_booking_by_token_hash also returns duration, amount and the review flag.

begin;

alter table public.bookings
  drop constraint if exists bookings_cancel_reason_values,
  add constraint bookings_cancel_reason_values check (
    cancel_reason is null
    or cancel_reason in ('hold_expired', 'payment_failed', 'operator', 'customer_request')
  );

-- Frees a pending slot. Pass a booking id (checkout closed) or a Razorpay order id
-- (payment.failed webhook). Only pending rows change, so a confirmed booking is
-- never released. A payment captured later is handled by confirm_booking_payment step 7.
create or replace function public.release_pending_booking(
  p_booking_id uuid default null,
  p_razorpay_order_id text default null
) returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_id uuid;
begin
  if (p_booking_id is null) = (p_razorpay_order_id is null) then
    return pg_catalog.jsonb_build_object('ok', false, 'code', 'invalid_input');
  end if;

  update public.bookings
  set
    booking_status = 'cancelled',
    cancel_reason = 'payment_failed',
    cancelled_at = pg_catalog.now(),
    payment_status = case
      when p_razorpay_order_id is not null then 'failed'
      else 'unpaid'
    end
  where booking_status = 'pending'
    and (id = p_booking_id or razorpay_order_id = p_razorpay_order_id)
  returning id into v_id;

  return pg_catalog.jsonb_build_object(
    'ok', true,
    'code', case when v_id is null then 'unchanged' else 'released' end
  );
end;
$$;

-- The signature changes, so the old function is dropped to avoid an ambiguous overload.
drop function if exists public.confirm_booking_payment(text, text, integer, text);

create or replace function public.confirm_booking_payment(
  p_razorpay_order_id text,
  p_razorpay_payment_id text,
  p_amount_paise integer,
  p_currency text,
  p_slot_free boolean default true
) returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v public.bookings%rowtype;
  v_lost boolean := false;
  v_notify boolean := false;
  v_reason text;
  v_slot_free boolean := coalesce(p_slot_free, true);
begin
  if p_razorpay_order_id is null
    or pg_catalog.btrim(p_razorpay_order_id) = ''
    or p_razorpay_payment_id is null
    or pg_catalog.btrim(p_razorpay_payment_id) = ''
  then
    return pg_catalog.jsonb_build_object(
      'ok', false,
      'code', 'order_not_found',
      'booking_id', null,
      'already_confirmed', false,
      'notify', false
    );
  end if;

  select *
  into v
  from public.bookings
  where razorpay_order_id = p_razorpay_order_id
  for update;

  -- 1. Unknown order.
  if not found then
    return pg_catalog.jsonb_build_object(
      'ok', false,
      'code', 'order_not_found',
      'booking_id', null,
      'already_confirmed', false,
      'notify', false
    );
  end if;

  -- 2. Already confirmed with this payment id. Change nothing.
  if v.booking_status = 'confirmed'
    and v.razorpay_payment_id = p_razorpay_payment_id
  then
    return pg_catalog.jsonb_build_object(
      'ok', true,
      'code', 'already_confirmed',
      'booking_id', v.id,
      'already_confirmed', true,
      'notify', false
    );
  end if;

  -- 3. Already confirmed with a different payment id. Do not overwrite the id.
  if v.booking_status = 'confirmed'
    and v.razorpay_payment_id is distinct from p_razorpay_payment_id
  then
    v_reason := pg_catalog.left(
      'second payment received: ' || p_razorpay_payment_id,
      300
    );
    v_notify := v.review_reason is distinct from v_reason;

    update public.bookings
    set
      needs_manual_review = true,
      review_reason = v_reason
    where id = v.id;

    return pg_catalog.jsonb_build_object(
      'ok', false,
      'code', 'duplicate_payment',
      'booking_id', v.id,
      'already_confirmed', false,
      'notify', v_notify
    );
  end if;

  -- 4. Idempotent replay of a payment already flagged for a refund, or already
  -- refunded. Change nothing and do not alert the practitioner again.
  if v.booking_status in ('failed', 'cancelled')
    and v.payment_status in ('refund_pending', 'refunded')
    and v.razorpay_payment_id = p_razorpay_payment_id
  then
    return pg_catalog.jsonb_build_object(
      'ok', false,
      'code', case
        when v.booking_status = 'failed' then 'paid_slot_lost'
        else 'paid_but_cancelled'
      end,
      'booking_id', v.id,
      'already_confirmed', false,
      'notify', false
    );
  end if;

  -- 5. Amount or currency mismatch. Do not confirm and do not store the payment id.
  if p_amount_paise is distinct from v.amount_paise or p_currency is distinct from 'INR' then
    v_reason := pg_catalog.left(
      'amount mismatch: expected '
        || v.amount_paise::text
        || ' INR, received '
        || coalesce(p_amount_paise::text, 'null')
        || ' '
        || coalesce(p_currency, 'null')
        || ' for '
        || p_razorpay_payment_id,
      300
    );
    v_notify := v.review_reason is distinct from v_reason;

    update public.bookings
    set
      needs_manual_review = true,
      review_reason = v_reason
    where id = v.id;

    return pg_catalog.jsonb_build_object(
      'ok', false,
      'code', 'amount_mismatch',
      'booking_id', v.id,
      'already_confirmed', false,
      'notify', v_notify
    );
  end if;

  -- 6. Pending, the hold is still valid, and the calendar is still free.
  if v.booking_status = 'pending'
    and v_slot_free
    and (v.hold_expires_at is null or v.hold_expires_at >= pg_catalog.now())
  then
    update public.bookings
    set
      booking_status = 'confirmed',
      payment_status = 'paid',
      razorpay_payment_id = p_razorpay_payment_id,
      confirmed_at = pg_catalog.now(),
      calendar_sync_status = 'pending'
    where id = v.id;

    return pg_catalog.jsonb_build_object(
      'ok', true,
      'code', 'confirmed',
      'booking_id', v.id,
      'already_confirmed', false,
      'notify', false
    );
  end if;

  -- 7. Pending with an expired hold, already released (hold_expired or
  -- payment_failed), or the practitioner's calendar became busy meanwhile.
  -- The inner block rolls back on its own if the exclusion constraint rejects
  -- the re-activation. The failure update must run after that block.
  if v.booking_status = 'pending' or (
    v.booking_status = 'cancelled'
    and v.cancel_reason in ('hold_expired', 'payment_failed')
  ) then
    if not v_slot_free then
      v_lost := true;
    else
      begin
        update public.bookings
        set
          booking_status = 'confirmed',
          payment_status = 'paid',
          razorpay_payment_id = p_razorpay_payment_id,
          confirmed_at = pg_catalog.now(),
          calendar_sync_status = 'pending',
          cancel_reason = null,
          cancelled_at = null
        where id = v.id;
      exception
        when exclusion_violation then
          v_lost := true;
      end;
    end if;

    if v_lost then
      update public.bookings
      set
        booking_status = 'failed',
        payment_status = 'refund_pending',
        razorpay_payment_id = p_razorpay_payment_id,
        needs_manual_review = true,
        cancel_reason = null,
        review_reason = case
          when v_slot_free
            then 'paid after the hold ended and the slot is taken; refund or reschedule'
          else 'paid but the calendar is busy at that time; refund or reschedule'
        end
      where id = v.id;

      return pg_catalog.jsonb_build_object(
        'ok', false,
        'code', 'paid_slot_lost',
        'booking_id', v.id,
        'already_confirmed', false,
        'notify', true
      );
    end if;

    return pg_catalog.jsonb_build_object(
      'ok', true,
      'code', 'confirmed',
      'booking_id', v.id,
      'already_confirmed', false,
      'notify', false
    );
  end if;

  -- 8. Operator or customer cancellation, or any other state. Do not re-activate.
  update public.bookings
  set
    payment_status = 'refund_pending',
    razorpay_payment_id = p_razorpay_payment_id,
    needs_manual_review = true,
    review_reason = 'payment received after booking was cancelled or could not be confirmed; refund in Razorpay dashboard'
  where id = v.id;

  return pg_catalog.jsonb_build_object(
    'ok', false,
    'code', 'paid_but_cancelled',
    'booking_id', v.id,
    'already_confirmed', false,
    'notify', true
  );
exception
  when unique_violation then
    return pg_catalog.jsonb_build_object(
      'ok', false,
      'code', 'payment_id_conflict',
      'booking_id', v.id,
      'already_confirmed', false,
      'notify', false
    );
end;
$$;

create or replace function public.get_booking_by_token_hash(
  p_token_hash text
) returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v public.bookings%rowtype;
begin
  if p_token_hash is null or p_token_hash !~ '^[0-9a-f]{64}$' then
    return pg_catalog.jsonb_build_object('ok', false, 'code', 'not_found');
  end if;

  select *
  into v
  from public.bookings
  where public_token_hash = p_token_hash;

  if not found then
    return pg_catalog.jsonb_build_object('ok', false, 'code', 'not_found');
  end if;

  -- No email, phone, or note. The route decides what the browser may see.
  return pg_catalog.jsonb_build_object(
    'ok', true,
    'booking', pg_catalog.jsonb_build_object(
      'booking_status', v.booking_status,
      'payment_status', v.payment_status,
      'session_name', v.session_name,
      'start_at', v.starts_at,
      'end_at', v.ends_at,
      'timezone', v.timezone,
      'customer_name', v.customer_name,
      'razorpay_order_id', v.razorpay_order_id,
      'id', v.id,
      'hold_expires_at', v.hold_expires_at,
      'calendar_sync_status', v.calendar_sync_status,
      'duration_minutes', v.duration_minutes,
      'amount_paise', v.amount_paise,
      'needs_manual_review', v.needs_manual_review
    )
  );
end;
$$;

revoke all on function public.release_pending_booking(uuid, text) from public, anon, authenticated;
revoke all on function public.confirm_booking_payment(text, text, integer, text, boolean) from public, anon, authenticated;
revoke all on function public.get_booking_by_token_hash(text) from public, anon, authenticated;
grant execute on function public.release_pending_booking(uuid, text) to service_role;
grant execute on function public.confirm_booking_payment(text, text, integer, text, boolean) to service_role;
grant execute on function public.get_booking_by_token_hash(text) to service_role;

commit;

-- Make the API pick up the new signatures straight away.
notify pgrst, 'reload schema';
