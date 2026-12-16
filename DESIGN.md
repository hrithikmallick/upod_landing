# Upodhoukon design system

Shared by the shop (`shop.upodhoukon.com`) and the landing page (`upodhoukon.com`), so moving between them feels like one site. The values come from the shop: `src/index.css` and `src/store.css` in the `E-commerce` repository. Change both together.

**Feeling:** warm, calm and handmade. Paper and forest green, large serif headings, real photographs. The shop's Casual Wear section has its own dark look, described at the end. Everything else is light only.

## Color

Use the names, never raw values.

| Token | Value | Role |
|---|---|---|
| `--shop-paper` | `#faf8f1` | Page background |
| `--shop-white` | `#fffefa` | Header, cards, form fields |
| `--shop-parchment` | `#eee9dc` | Hero panel, footer, photo placeholders |
| `--shop-ink` | `#18281e` | Headings and body text |
| `--shop-muted` | `#526158` | Supporting text |
| `--shop-green` | `#234733` | Primary: buttons and links |
| `--shop-green-dark` | `#193625` | Primary button on hover |
| `--shop-soft-green` | `#e7eee3` | Quiet hover, icon background |
| `--shop-clay` | `#884d31` | The one accent: small labels, focus ring, current page |
| `--shop-border` | `#d9d9cc` | Decorative borders and dividers |
| `--shop-field-border` | `#7d877b` | Form field borders |
| `--shop-error` | `#8b3026` | Error text and invalid fields |

Text in ink, muted, green, clay or error has at least 4.5:1 contrast on every background above.

## Typography

- **Headings:** Georgia, weight 400, tight letter spacing (`-.04em` to `-.055em`). Italic green marks one phrase in the main heading.
- **Everything else:** Segoe UI, then the system font. No font downloads. Bengali text uses the device's own Bengali font.

| Use | Size | Line height |
|---|---|---|
| Main heading | `clamp(3rem, 4.35vw, 4.55rem)` | 1.06 |
| Section heading | `clamp(2rem, 3vw, 2.75rem)` | 1.12 |
| Small heading | `1.55rem` | 1.12 |
| Intro text | `clamp(1rem, 1.45vw, 1.12rem)` | 1.55 |
| Body | `1rem` | 1.55 |
| Buttons, links, notes | `.92rem`, weight 650 | 1.55 |
| Label above a heading | `.78rem`, weight 750, capitals, `.13em` spacing | 1.55 |

Keep text lines to 65 characters or fewer.

## Spacing and shape

- **Content width:** 82rem at most, with side margins from 1rem to 4rem.
- **Between sections:** `clamp(2.75rem, 6vw, 5rem)`.
- **Radius:** `.45rem` for buttons and fields, `.6rem` for cards, `.85rem` for the hero.
- **Shadows:** none. Borders and background color separate things.

## Components

- **Primary button:** green with white text. One per section at most.
- **Secondary button:** white with a border and green text.
- **Quiet link:** green text with an arrow, underlined and clay on hover.
- **Focus:** a 3px clay outline with a 3px gap, on everything that can be focused.
- **Touch targets:** at least 44px high.
- **Form field:** visible label above, `--shop-field-border`, at least 46px high, error text below.
- **Header:** white with a bottom border. The wordmark is `UPODHOUKON.` with a clay full stop.
- **Motion:** color changes of `.18s`, plus the black curtain between the shop's two sections. None when the visitor prefers reduced motion.

## Casual Wear

The same token names with other values, so components need no changes. The wordmark stays in Georgia on both sides.

| Token | Value |
|---|---|
| `--shop-paper` / `--shop-white` / `--shop-parchment` | `#10100f` / `#1a1a18` / `#262521` |
| `--shop-ink` / `--shop-muted` | `#f5f2ea` / `#b5b0a5` |
| `--shop-green` (the action color) | `#f5f2ea`, with `#10100f` text |
| `--shop-clay` | `#e08a62` |
| `--shop-border` / `--shop-field-border` | `#3a3833` / `#827c70` |

Headings are Segoe UI, weight 800, in capitals. Corners are square, photographs black and white, and product cards have no frame and a 4:5 photo.

## Photos and icons

- Photographs of hands, craft and products, cropped to fill their frame. No AI-generated or watermarked pictures, and no photo of something the shop does not sell presented as a product.
- Line icons in the Lucide style. No emoji.
