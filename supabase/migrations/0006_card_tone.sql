-- Card colour chosen in the admin panel for reviews and events.
-- null means the card follows the automatic colour rotation.
-- Allowed names must match src/lib/card-tones.ts (tonePalette keys).

alter table public.testimonials
  add column if not exists card_tone text null;

alter table public.events_workshops
  add column if not exists card_tone text null;

alter table public.testimonials
  drop constraint if exists testimonials_card_tone_values,
  add constraint testimonials_card_tone_values check (
    card_tone is null or card_tone in (
      'blush', 'coral', 'peach', 'apricot', 'sand', 'butter', 'pistachio', 'parrot', 'sage',
      'mint', 'seafoam', 'aqua', 'sky', 'mist', 'periwinkle', 'lavender', 'lilac', 'orchid', 'white'
    )
  );

alter table public.events_workshops
  drop constraint if exists events_workshops_card_tone_values,
  add constraint events_workshops_card_tone_values check (
    card_tone is null or card_tone in (
      'blush', 'coral', 'peach', 'apricot', 'sand', 'butter', 'pistachio', 'parrot', 'sage',
      'mint', 'seafoam', 'aqua', 'sky', 'mist', 'periwinkle', 'lavender', 'lilac', 'orchid', 'white'
    )
  );
