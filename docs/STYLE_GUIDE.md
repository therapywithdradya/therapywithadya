# Style guide

The site uses the design that was reviewed as Demo 6 ("Bloom & Hope"): a warm beige page, black primary actions, dusty rose accents, soft sage support colour, and tinted cards in lilac, parrot green, butter, rose, lavender and white. It replaced the earlier dark-and-gold style from the anchor & sage reference on 2026-12-02.

Where things live:

- Theme tokens, section washes and the re-pointed `pink-*` and `emerald-*` scales: `src/app/globals.css`.
- Card tones (18 colours plus white) and their rotation: `src/lib/card-tones.ts`. Section wash helper: `src/lib/section-wash.ts`.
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

Each section takes a soft **wash**: `className={wash("mint")}` from `src/lib/section-wash.ts`. A wash fades from the page cream (`#FBF7EF`) into its tint and back out again, so neighbouring sections blend instead of meeting in a hard band. Washes rotate down every page:

| Wash | Top | Bottom | Card family it hides |
| --- | --- | --- | --- |
| sage (top of every page, flush to the navbar; from the hero photo's olive chairs) | `#E8ECDF` | `#E0E6D4` | green |
| cream | `#FBF7EF` | `#F5EEE1` | none |
| peach | `#FDF1E8` | `#FBE7D9` | orange |
| mint | `#EFF7F1` | `#E3F1E7` | green |
| sky | `#EFF4FB` | `#E3ECF7` | blue |
| lilac | `#F8F0F8` | `#EFE2F0` | magenta |
| blush | `#FCF1F2` | `#F7E3E6` | pink |
| butter | `#FDF8E7` | `#F9EFCF` | yellow |

- Avoid putting the same wash on two sections in a row, and don't put mint straight after sage.
- Pass the section's wash to `cardTone({ wash })` so no card matches its background.
- The first section of every page (and error, not-found, book and booking confirmation) uses sage, with no cream fade at the top, so the page opens on its own colour under the dark navbar.
- The black band (`bg-neutral-950`) is still used for the booking call to action and the footer.

## Card tones

Every card-like surface takes one of 18 soft tones plus white, from `src/lib/card-tones.ts`.

- **What a tone is:** plain hex data. `tone.style` sets CSS variables (`--tone-bg`, `--tone-line`, `--tone-ink`, `--tone-strong`…) on the card's outer element. The shared class strings (`tone.card`, `tone.eyebrow`, `tone.button`, `tone.primaryButton`, `tone.chip`, `tone.star`…) read those variables.
- **Using it:** always set both: `<div style={tone.style} className={`... ${tone.card}`}>`.

| Tone | Family | Background | Ink (eyebrow, links) | Solid button |
| --- | --- | --- | --- | --- |
| Blush | pink | `#F6D9DE` | `#883F4B` | `#AB4F5F` |
| Coral | pink | `#F8D3CC` | `#843E31` | `#AB5140` |
| Peach | orange | `#FADCC8` | `#7C4B29` | `#9B5D34` |
| Apricot | amber | `#FBE3B6` | `#705522` | `#876629` |
| Sand | amber | `#EFE2CF` | `#685538` | `#806845` |
| Butter | yellow | `#F6E7A6` | `#675A23` | `#7B6C2A` |
| Pistachio | lime | `#E3EFC6` | `#536130` | `#617239` |
| Parrot green | lime | `#DDEDB0` | `#515F2B` | `#627234` |
| Sage | green | `#DCE6CF` | `#4C5E33` | `#5D743E` |
| Mint | green | `#CDEBD3` | `#35623E` | `#40774B` |
| Seafoam | teal | `#C9E9E2` | `#335E55` | `#3F766A` |
| Aqua | teal | `#CBE6EE` | `#375C67` | `#447280` |
| Sky | blue | `#D3E2F5` | `#39587E` | `#476E9E` |
| Mist | blue | `#DFE3E8` | `#405977` | `#4F6E94` |
| Periwinkle | violet | `#D7DAF4` | `#474E90` | `#5D65AF` |
| Lavender | violet | `#E0D6F2` | `#5E4787` | `#785DAA` |
| Lilac | magenta | `#EAD5EC` | `#734077` | `#94539A` |
| Orchid | magenta | `#F0D3E6` | `#774064` | `#9C5483` |
| White | neutral | `#FFFFFF` | `#733949` | `#171717` |

**Contrast** (WCAG 2.2 AA), checked for every tone by `src/lib/card-tones.test.ts`:
- body `#404040` on the card: 7.4:1 or more,
- ink on the card: 5.5:1 or more,
- white on the solid button: 5.2:1 or more,
- stars: 3.4:1 or more,
- companion labels on any card: 4.5:1 or more.

**Rotation.** `cardTone(index, { wash, offset, override })` steps through `toneOrder`. The order was found by search so that:
- side-by-side cards are at least two steps apart on the colour wheel,
- the card directly below in a 2 or 3-column grid is never the same family,
- both rules still hold after a wash hides its family.

Give each section on a page a different `offset`, so sections don't all open with the same colour. Never hard-code card colours.

**Admin choice.** Clients can pick a card's colour in the admin panel, or leave it on Auto. A chosen colour overrides the rotation.
- Services, sessions, and the about page's work cards, approaches and qualifications store it as a `tone` field in site content.
- Reviews and events store it in a `card_tone` column, added by `supabase/migrations/0006_card_tone.sql`.
- Pass it as `override` to `cardTone`.

**Companion accents** (`tone.companion`): the services page's hook callout and topic chips use two other tones, so every card carries a little green and a little warmth.
- First companion: parrot green, or sky on green, lime and teal cards.
- Second companion: butter, or lavender on yellow, amber and orange cards.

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

- Sticky, 64px tall (72px from `sm`), near-black (`bg-neutral-950`) with white text, so it never blends with a section wash.
- Desktop (from `lg`, 1024px): site name at the left, then text links in `neutral-300` (white on hover, over `white/10`). The current link sits in a blush pill (`bg-[#F6D9DE] text-neutral-900`). A white "Book a session" button sits at the right (blush on hover).
- Phones and tablets (below `lg`): the white book button plus a menu button, both at least 40px tall. The menu opens as a dark drawer below the header and closes on navigation.
- Focus rings in the header are white, to stay visible on the dark background.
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
- Do not put two cards with the same tone next to each other. `cardTone` handles this; a client's admin choice may override it.
- Do not reuse any wording, photographs or branding from the anchor & sage reference.
