-- Client accounts. Apply after 0007_payment_hardening.sql, BEFORE deploying the code that uses it.
-- Safe for the code that is already deployed: the new argument has a default and
-- existing jsonb keys are unchanged. No rows are modified.
--
-- 1. profiles: one row per Clerk user. Contact details only: no therapy notes, no
--    reasons for seeking therapy, no intake answers.
-- 2. bookings.profile_id links a booking to its owner. Null for bookings made before login.
-- 3. create_pending_booking gains p_profile_id.
-- 4. get_booking_by_token_hash also returns owner_user_id, for the server's ownership check.

begin;

create table public.profiles (
  id uuid primary key default gen_random_uuid(),
  clerk_user_id text not null,
  name text not null default '',
  email text not null default '',
  phone text null,
  intake_completed_at timestamptz null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  constraint profiles_clerk_user_id_key unique (clerk_user_id),
  constraint profiles_clerk_user_id_len check (char_length(clerk_user_id) between 1 and 100),
  constraint profiles_name_len check (char_length(name) <= 100),
  constraint profiles_email_len check (char_length(email) <= 254),
  constraint profiles_email_lower check (email = lower(email)),
  constraint profiles_phone_len check (phone is null or char_length(phone) between 7 and 20)
);

comment on table public.profiles is
  'One row per Clerk user. Contact details only. Service-role key bypasses RLS; RLS is enabled with no policies, so a leaked anon key exposes nothing. Do not add this table to the supabase_realtime publication.';
comment on column public.profiles.intake_completed_at is
  'When the client said they submitted the intake form. Null means a new client. The answers are never stored here.';

create trigger profiles_set_updated_at
  before update on public.profiles
  for each row
  execute function public.set_updated_at();

alter table public.profiles enable row level security;
revoke all on table public.profiles from public, anon, authenticated;
grant select, insert, update, delete on table public.profiles to service_role;

-- Deleting a profile keeps the booking, which is needed for accounting.
alter table public.bookings
  add column profile_id uuid null references public.profiles (id) on delete set null;

create index bookings_profile_id_starts_at_idx
  on public.bookings (profile_id, starts_at)
  where profile_id is not null;

-- The signature changes, so the old function is dropped to avoid an ambiguous overload.
drop function if exists public.create_pending_booking(
  text, text, integer, integer, integer, timestamptz, text, text, text, text, text, text
);

create or replace function public.create_pending_booking(
  p_session_slug text,
  p_session_name text,
  p_price_paise integer,
  p_duration_minutes integer,
  p_buffer_minutes integer,
  p_start_at timestamptz,
  p_customer_name text,
  p_customer_email text,
  p_customer_phone text,
  p_customer_note text,
  p_timezone text,
  p_token_hash text,
  p_profile_id uuid default null
) returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_name text;
  v_email text;
  v_phone text;
  v_note text;
  v_end timestamptz;
  v_blocked timestamptz;
  v_hold timestamptz;
  v_id uuid;
  v_constraint text;
begin
  -- Expiry is committed with this transaction even when the insert is rejected.
  -- The insert has its own sub-block so a slot_taken error does not undo the sweep.
  perform public.expire_stale_pending_bookings();

  v_name := pg_catalog.btrim(p_customer_name);
  v_email := pg_catalog.lower(pg_catalog.btrim(p_customer_email));
  v_phone := pg_catalog.btrim(p_customer_phone);
  v_note := nullif(pg_catalog.btrim(p_customer_note), '');

  if p_price_paise is null or p_price_paise <= 0 then
    return pg_catalog.jsonb_build_object('ok', false, 'code', 'invalid_price');
  end if;

  if p_duration_minutes is null or p_duration_minutes < 15 or p_duration_minutes > 480 then
    return pg_catalog.jsonb_build_object('ok', false, 'code', 'invalid_duration');
  end if;

  if p_buffer_minutes is null or p_buffer_minutes < 0 or p_buffer_minutes > 120 then
    return pg_catalog.jsonb_build_object('ok', false, 'code', 'invalid_buffer');
  end if;

  if p_timezone is null or pg_catalog.btrim(p_timezone) = '' or not exists (
    select 1
    from pg_catalog.pg_timezone_names
    where name = p_timezone
  ) then
    return pg_catalog.jsonb_build_object('ok', false, 'code', 'invalid_timezone');
  end if;

  -- 120 days is a database backstop. The app enforces the real 60-day horizon.
  if p_start_at is null
    or p_start_at <= pg_catalog.now()
    or p_start_at > pg_catalog.now() + interval '120 days'
  then
    return pg_catalog.jsonb_build_object('ok', false, 'code', 'invalid_time');
  end if;

  if p_token_hash is null or p_token_hash !~ '^[0-9a-f]{64}$' then
    return pg_catalog.jsonb_build_object('ok', false, 'code', 'invalid_token');
  end if;

  if p_session_slug is null
    or p_session_slug !~ '^[a-z0-9-]{1,60}$'
    or p_session_name is null
    or pg_catalog.char_length(p_session_name) < 1
    or pg_catalog.char_length(p_session_name) > 120
    or v_name is null
    or pg_catalog.char_length(v_name) < 1
    or pg_catalog.char_length(v_name) > 100
    or v_email is null
    or pg_catalog.char_length(v_email) > 254
    or pg_catalog.strpos(v_email, '@') < 2
    or v_phone is null
    or pg_catalog.char_length(v_phone) < 7
    or pg_catalog.char_length(v_phone) > 20
    or (v_note is not null and pg_catalog.char_length(v_note) > 500)
  then
    return pg_catalog.jsonb_build_object('ok', false, 'code', 'invalid_input');
  end if;

  v_end := p_start_at + pg_catalog.make_interval(mins => p_duration_minutes);
  v_blocked := v_end + pg_catalog.make_interval(mins => p_buffer_minutes);
  v_hold := pg_catalog.now() + interval '15 minutes';

  begin
    insert into public.bookings (
      public_token_hash,
      session_slug,
      session_name,
      amount_paise,
      currency,
      duration_minutes,
      buffer_minutes,
      customer_name,
      customer_email,
      customer_phone,
      customer_note,
      starts_at,
      ends_at,
      blocked_until,
      timezone,
      booking_status,
      payment_status,
      hold_expires_at,
      profile_id
    ) values (
      p_token_hash,
      p_session_slug,
      p_session_name,
      p_price_paise,
      'INR',
      p_duration_minutes,
      p_buffer_minutes,
      v_name,
      v_email,
      v_phone,
      v_note,
      p_start_at,
      v_end,
      v_blocked,
      p_timezone,
      'pending',
      'unpaid',
      v_hold,
      p_profile_id
    )
    returning id into v_id;
  exception
    when exclusion_violation then
      return pg_catalog.jsonb_build_object('ok', false, 'code', 'slot_taken');
    when unique_violation then
      get stacked diagnostics v_constraint = constraint_name;
      if v_constraint = 'bookings_public_token_hash_key' then
        return pg_catalog.jsonb_build_object('ok', false, 'code', 'token_conflict');
      end if;
      return pg_catalog.jsonb_build_object('ok', false, 'code', 'invalid_input');
    when check_violation or foreign_key_violation then
      return pg_catalog.jsonb_build_object('ok', false, 'code', 'invalid_input');
  end;

  -- price_paise / start_at / end_at are the jsonb contract from this phase.
  -- The stored columns are amount_paise / starts_at / ends_at.
  return pg_catalog.jsonb_build_object(
    'ok', true,
    'booking', pg_catalog.jsonb_build_object(
      'id', v_id,
      'session_name', p_session_name,
      'start_at', p_start_at,
      'end_at', v_end,
      'price_paise', p_price_paise,
      'currency', 'INR',
      'hold_expires_at', v_hold
    )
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
      'needs_manual_review', v.needs_manual_review,
      'owner_user_id', (
        select p.clerk_user_id from public.profiles p where p.id = v.profile_id
      )
    )
  );
end;
$$;

revoke all on function public.create_pending_booking(
  text, text, integer, integer, integer, timestamptz, text, text, text, text, text, text, uuid
) from public, anon, authenticated;
revoke all on function public.get_booking_by_token_hash(text) from public, anon, authenticated;
grant execute on function public.create_pending_booking(
  text, text, integer, integer, integer, timestamptz, text, text, text, text, text, text, uuid
) to service_role;
grant execute on function public.get_booking_by_token_hash(text) to service_role;

commit;

-- Make the API pick up the new table and signatures straight away.
notify pgrst, 'reload schema';
