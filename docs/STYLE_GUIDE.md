# Style guide

The site uses the design that was reviewed as Demo 6 ("Bloom & Hope"): a warm beige page, black primary actions, dusty rose accents, soft sage support colour, and tinted cards in lilac, parrot green, butter, rose, lavender and white. It replaced the earlier dark-and-gold style from the anchor & sage reference on 2026-12-02.

Where things live:

- Theme tokens, card tone tokens (`--color-tone-*`) and the re-pointed `pink-*` and `emerald-*` scales: `src/app/globals.css`.
- Card tones and their rotation: `src/lib/card-tones.ts`.
- Header, footer and booking band: `src/components/site-header.tsx`, `src/components/site-footer.tsx`, `src/components/home/booking-cta.tsx`.

## Theme tokens

| Token | Hex | Use |
| --- | --- | --- |
| `--background` | `#FAF6EE` | Page background (beige). `themeColor` in `src/app/layout.tsx` must match it |
| `--surface` | `#F8ECEE` | Blush panels, `Section background="surface"`, admin panels |
| `--ink` | `#171717` | Primary text |
| `--muted` | `#525252` | Secondary text |
| `--primary` | `#171717` | Primary button fill |
| `--primary-hover` | `#000000` | Primary button hover |
| `--on-primary` | `#FFFFFF` | Text on primary |
| `--accent` / `--success` | `#476345` | Sage green |
| `--border` | `#E3D5BC` | Borders and dividers (sand) |
| `--focus-ring` | `#A9596B` | Focus outline (rose) |
| `--error` | `#B91C1C` | Error text |

Contrast (WCAG 2.2 AA):

- Ink on background: 16.63:1. Ink on surface: 15.56:1.
- Muted on background: 7.25:1. Muted on surface: 6.78:1.
- White on primary: 17.93:1.
- Sage on background: 6.21:1. Error on background: 6.00:1.
- Focus ring on background: 4.50:1.

## Accent scales

Tailwind's stock pink is a cool magenta that clashes with the beige, so `globals.css` re-points the whole scale in `@theme`. Any `pink-*` utility is dusty rose, and any `emerald-*` utility is sage.

- Pink: `50 #FCF5F5`, `100 #F8E7E9`, `200 #F0D0D5`, `300 #E4B0B9`, `400 #D4909D`, `500 #C17282`, `600 #A9596B`, `700 #8E4658`, `800 #733949`, `900 #5A2E3A`.
- Emerald (sage): `50 #F1F5EF`, `100 #E2EBDE`, `200 #CBDAC4`, `300 #AFC6A6`, `400 #8FAD85`, `500 #71926A`, `600 #5A7A55`, `700 #476345`, `800 #3A5039`, `900 #2F412F`.
- Use `pink-700` or darker for rose text on light backgrounds. Use `pink-300` for rose text on the black footer and booking band.
- Text selection is `pink-100` with `pink-900` text.

## Section backgrounds

Sections alternate soft vertical gradients rather than flat colours:

- Beige hero: `from-[#FBF7EF] via-[#F7F0E3] to-[#F7F0E3]`. Used at the top of inner pages, privacy, terms, not-found and error.
- Beige to blush: `from-[#FBF7EF] via-[#FAF0F1] to-[#F1F5EF]`. Used on book, booking confirmation and admin.
- Sage tints (`#F1F5EF` to `#E5ECE1`) and blush tints (`#FAF0F1` to `#F3E1E4`) for alternate sections.
- Black band (`bg-neutral-950`, white heading, `neutral-300` body) for the booking call to action and the footer.

## Card tones

Every card-like surface takes one tone from `cardTones` in `src/lib/card-tones.ts`. A tone gives the background and border plus matching eyebrow, title, body, divider, link, chip, badge, button, price and star classes, so a green card gets green accents and a green button. The colours are `--color-tone-*` tokens in `globals.css` (used as `bg-tone-parrot`, `border-tone-parrot-line` and so on).

| Tone | Background | Border | Eyebrow | Button | Buttons and links |
| --- | --- | --- | --- | --- | --- |
| lilac | `#e3d5ec` | `#ccb6db` | `#6B4A7A` | `#6B4A7A` | `#5E3F6D` |
| lavender | `#d4d0f0` | `#b8b3e2` | `#4F4585` | `#574A8C` | `#433A73` |
| parrot | `#cdeab1` | `#a7d27a` | `#3F6B1A` | `#467620` | `#335A14` |
| butter | `#f6e0a3` | `#dec172` | `#6E4F12` | `#80531A` | `#634710` |
| rose | `#f0d2d8` | `#ddb0ba` | `#8E4658` (`pink-700`) | `#8E4658` | `#733949` (`pink-800`) |
| white | `#FFFFFF` | `#EADCC6` | `#8E4658` (`pink-700`) | `#171717` (black) | `#733949` (`pink-800`) |

Contrast on each card background (WCAG 2.2 AA): body text `#404040` 6.95:1 or more, eyebrows 4.81:1 or more, parrot and butter chip labels 5.05:1 or more, white button text 5.42:1 or more, decorative stars 3.45:1 or more.

Order (client request, December 2026): **lilac → parrot → butter → rose → lavender → white**, then repeat (purple → green → yellow → pink → purple → white). The two purples are different shades, lilac then a cooler lavender, so every card in a cycle has its own colour.

- `toneOrders.onBeige` and `toneOrders.services` use the full sequence. The sessions page uses it too, because its cards sit on the beige part of the gradient.
- Sections with a tinted background drop the card tone closest to it, otherwise that card disappears into the section (parrot green on a sage section is 1.02:1). With one tone gone, these rotations run 8 steps so the two purples stay 4 apart:
  - `toneOrders.onSage`: lilac → butter → rose → white → lavender → butter → rose → white.
  - `toneOrders.onRose` and `toneOrders.reviews`: lilac → parrot → butter → white → lavender → parrot → butter → white.
- In 1-column and 3-column grids no card shares a colour family with the card beside, above or below it. The one exception: in a 2-column grid of seven or more cards on beige, card 5 (lavender) sits above card 7 (lilac). That's the same family in a different shade, and no 2-column grid on the site has that many cards today.
- Use `cardTone(index, order)`, `serviceCardTheme(index)` or `reviewCardTheme(index)` rather than hard-coding card colours. New cards pick up the order automatically.

Companion accents (`tone.companion`) thread parrot green and butter beige through every card, whatever its background. The services page uses them for the hook callout and the topic chips:

| Card | Hook callout and first chip group | Second chip group |
| --- | --- | --- |
| lilac | parrot | butter |
| parrot | butter | white |
| butter | parrot | white |
| rose | parrot | butter |
| lavender | butter | parrot |
| white | parrot | butter |

Chip-group labels take the matching colour: `#335A14` for parrot, `#6E4F12` for butter. Both pass AA on every card (5.05:1 or more).

## Type

- Headings: Plus Jakarta Sans, weight 600, `letter-spacing: -0.02em`, line-height 1.15. `h1` is weight 700. The home hero heading is weight 500.
- Body: Inter, 16px, line-height 1.7.
- Scale tokens: `text-display` `clamp(2rem, 5vw, 3.75rem)`, `text-heading` `clamp(1.75rem, 4vw, 2.75rem)`, `text-lead` `clamp(1.125rem, 1rem + 0.4vw, 1.25rem)`, `text-body` `1rem`.
- Eyebrows: heading font, 12–14px, weight 600, uppercase, tracking `0.16em`–`0.18em`, rose (`pink-700`) or the card tone's eyebrow colour.
- Both faces are loaded with `next/font`.

## Spacing and layout

- Container: max-width 1200px (`max-w-[75rem]`), centered, gutter `clamp(1rem, 0.4rem + 2.4vw, 3rem)`.
- Section padding: `py-section`, which is `clamp(3rem, 2rem + 3vw, 5rem)`.
- Radius: buttons 12px (`rounded-button`), cards 16px (`rounded-card`), hero image 24px with a 4px white border, pills fully round.
- Shadows are soft and warm: soft `0 2px 14px rgb(23 23 23 / 0.06)`, card `0 8px 28px rgb(23 23 23 / 0.09)`, nav `0 2px 12px rgb(23 23 23 / 0.07)`.

## Buttons

- Primary: black fill (`bg-neutral-900`, hover `bg-black`), white text, 12px radius, at least 48px tall, weight 600, soft shadow.
- Secondary: rose outline (`border-pink-200`, beige or white fill, `text-pink-700`), hover to white with `border-pink-300`.
- On the black band: `bg-pink-300` with `text-neutral-950`, hover `bg-pink-200`.
- Inside a tinted card, use the tone's `button` and `primaryButton` classes.
- Focus: 2px rose outline with a 2px offset.

## Header

- Sticky, 64px tall (72px from `sm`), translucent beige (`bg-[#FAF6EE]/92`) with backdrop blur, a sand bottom border and the nav shadow.
- Desktop (from `lg`, 1024px): site name at the left, then text links. The current link sits in a blush pill (`bg-[#F3E1E4] text-pink-700`), and hover shows a lighter blush. A black "Book a session" button sits at the right.
- Phones and tablets (below `lg`): the black book button plus a menu button, both at least 40px tall. The menu opens as a beige drawer below the header and closes on navigation.
- Anything sticky below the header (such as the admin tab bar) offsets by `top-16 sm:top-[4.5rem]`.

## Footer

- Black (`bg-neutral-950`) with sand-coloured links (`#EFE4D0`, hover `pink-200`).
- Four groups: brand with tagline and practitioner name, quick links, contact, and round social links. Group labels are small uppercase `pink-300`.
- A hairline divider, then copyright and the privacy and terms links.

## Admin

- `/admin` uses the beige-to-blush gradient and the same tokens as the public site.
- Login card: rose card tone with a rose "Practitioner Portal" pill.
- Tabs: the active tab is black with white text, and inactive tabs are white with a sand border and a rose hover.
- Status messages use light tints: success `emerald-50`/`emerald-200`/`emerald-800` (sage), warning `amber-50`/`amber-200`/`amber-800`, and error or destructive `red-50`/`red-200`/`red-700`, with `hover:bg-red-100` on destructive buttons.

## Other details

- The Razorpay checkout colour is `#8E4658` (`pink-700`).
- The gallery lightbox keeps a dark overlay with light text, because it sits over photographs.
- Icons are Lucide line icons.
- Motion is limited to short colour and shadow transitions, and the existing reduced-motion rules stay.

## Rules

- Use the tokens, the pink and emerald scales, and the card tones. Do not add Tailwind's stock magenta pinks or bright greens.
- Do not use `pink-300` to `pink-500` as text on light backgrounds, because it fails contrast.
- Do not put two cards with the same tone next to each other.
- Do not reuse any wording, photographs or branding from the anchor & sage reference.
