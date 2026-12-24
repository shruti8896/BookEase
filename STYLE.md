# STYLE.md — BookEase Frontend Style Guide

Every page must follow these rules so the whole site looks like one product.
Use **Tailwind CSS v4 utility classes** only. Design tokens live in `frontend/src/index.css` under
`@theme`. Do not add other CSS files, inline `style={{}}` objects, or one-off hex colours in JSX.

**Personality:** calm, elegant, welcoming, trustworthy. Lots of white space, soft corners, one strong
brand colour used sparingly.

---

## 1. Colour palette

### 1.1 Tokens (defined in `src/index.css`)

```css
@import "tailwindcss";

@theme {
  /* Brand — rose/berry */
  --color-brand-50:  #fdf2f6;
  --color-brand-100: #fce7ef;
  --color-brand-200: #f9cfe0;
  --color-brand-300: #f4a8c6;
  --color-brand-400: #ec75a2;
  --color-brand-500: #e04d82;
  --color-brand-600: #c93266;
  --color-brand-700: #a82451;
  --color-brand-800: #8b2145;
  --color-brand-900: #741f3d;

  /* Accent — soft gold, for small highlights only */
  --color-accent-100: #f7f0e1;
  --color-accent-500: #c8a165;
  --color-accent-700: #8a6a35;

  /* Fonts */
  --font-display: "Playfair Display", Georgia, serif;
  --font-sans: "Inter", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
}
```

Neutrals use Tailwind's built-in **`stone`** scale. Status colours use built-in **`emerald`**,
**`amber`**, **`red`** and **`sky`**. Do not use other Tailwind colour families.

### 1.2 Usage rules

| Purpose | Class |
|---|---|
| Page background | `bg-stone-50` |
| Surface (cards, modals, navbar) | `bg-white` |
| Subtle section background | `bg-brand-50` |
| Primary text | `text-stone-900` |
| Secondary text | `text-stone-600` |
| Muted text / placeholders | `text-stone-500` / `placeholder:text-stone-400` |
| Borders / dividers | `border-stone-200` |
| Primary action (buttons) | `bg-brand-600 hover:bg-brand-700 text-white` |
| Links | `text-brand-700 hover:text-brand-800 underline-offset-4 hover:underline` |
| Focus ring | `focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2` |
| Price highlight | `text-stone-900 font-semibold` (never brand colour for long numbers) |
| AI / premium hint | `text-accent-700 bg-accent-100` (badges only) |

| Status | Badge classes |
|---|---|
| Success / Completed / Available / Active | `bg-emerald-50 text-emerald-700 ring-emerald-600/20` |
| Warning / Disabled slot | `bg-amber-50 text-amber-800 ring-amber-600/20` |
| Error / Cancelled / Inactive | `bg-red-50 text-red-700 ring-red-600/20` |
| Info / Booked | `bg-sky-50 text-sky-700 ring-sky-600/20` |
| Neutral / Past | `bg-stone-100 text-stone-600 ring-stone-500/20` |

Rules:
- Brand colour is for **one primary action per view**, active nav items and key highlights — not for
  large blocks of text.
- Text on white must have at least 4.5:1 contrast: use `brand-700` or darker for brand-coloured text.
- Never communicate meaning by colour alone — always include a text label (e.g. status badges).
- **No dark mode** for this project.

---

## 2. Typography

Fonts loaded once in `index.html` from Google Fonts (`display=swap`):
**Playfair Display** (600, 700) for headings and **Inter** (400, 500, 600) for everything else.

| Element | Classes |
|---|---|
| Logo "BookEase" | `font-display text-2xl font-bold text-brand-700` |
| Hero title (Home only) | `font-display text-4xl sm:text-5xl font-bold tracking-tight text-stone-900` |
| Page title (`h1`) | `font-display text-3xl font-semibold text-stone-900` |
| Section title (`h2`) | `font-display text-2xl font-semibold text-stone-900` |
| Card title (`h3`) | `text-lg font-semibold text-stone-900` (Inter) |
| Body | `text-base text-stone-700 leading-relaxed` |
| Small / helper text | `text-sm text-stone-500` |
| Labels | `text-sm font-medium text-stone-700` |
| Table header | `text-xs font-semibold uppercase tracking-wide text-stone-500` |
| Prices | `font-semibold tabular-nums` |

Rules:
- One `h1` per page. Do not skip heading levels.
- Body text width max `max-w-prose` for paragraphs.
- Sentence case for headings and buttons ("Book appointment", not "BOOK APPOINTMENT").

---

## 3. Spacing and layout

Use Tailwind's default 4px spacing scale. Preferred steps: **2, 3, 4, 6, 8, 12, 16**. Avoid odd values
(5, 7, 9, 11) and arbitrary values (`p-[13px]`).

| Thing | Rule |
|---|---|
| Page container | `mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8` |
| Narrow forms (login, register) | `mx-auto w-full max-w-md` |
| Medium forms (book, advisor) | `mx-auto w-full max-w-2xl` |
| Page vertical padding | `py-8 sm:py-12` |
| Space between page sections | `space-y-12` (or `mt-12`) |
| Space inside a card | `p-5 sm:p-6` |
| Gap between form fields | `space-y-4` |
| Gap between label and input | `space-y-1.5` (only allowed half step) |
| Grids of cards | `grid gap-6 sm:grid-cols-2 lg:grid-cols-3` |
| Button groups | `flex flex-wrap gap-3` |

---

## 4. Shape, borders and shadows

| Element | Radius | Border / shadow |
|---|---|---|
| Cards, modals | `rounded-2xl` | `border border-stone-200 shadow-sm` |
| Buttons, inputs, selects | `rounded-lg` | inputs: `border border-stone-300` |
| Badges, slot pills, avatars | `rounded-full` | badges: `ring-1 ring-inset` |
| Images | `rounded-2xl` | — |

Only `shadow-sm` (default) and `shadow-lg` (modals, dropdowns). No other shadows.

---

## 5. Components

Build these once in `src/components/ui/` and reuse them. Do not restyle buttons/inputs inline in pages.

### 5.1 Button (`Button.jsx`)
Base: `inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold
transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500
focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50`

| Variant | Classes |
|---|---|
| `primary` | `bg-brand-600 text-white hover:bg-brand-700` |
| `secondary` | `bg-white text-stone-800 border border-stone-300 hover:bg-stone-50` |
| `ghost` | `text-stone-700 hover:bg-stone-100` |
| `danger` | `bg-red-600 text-white hover:bg-red-700` |

Sizes: `sm` → `px-3 py-1.5 text-sm`, `md` (default), `lg` → `px-6 py-3 text-base`.
Props: `variant`, `size`, `loading` (shows spinner + disables), `type` (default `"button"`).

### 5.2 Form fields (`Input`, `Select`, `Textarea`)
- Field: `block w-full rounded-lg border border-stone-300 bg-white px-3 py-2.5 text-stone-900
  shadow-sm placeholder:text-stone-400 focus:border-brand-500 focus:outline-none focus:ring-2
  focus:ring-brand-500/30`
- Error state: `border-red-500 focus:ring-red-500/30` + message `text-sm text-red-600` below.
- Every field has a visible `<label>` linked with `htmlFor`/`id`. Required fields marked with `*`.
- Helper text below in `text-sm text-stone-500`.

### 5.3 Card
`rounded-2xl border border-stone-200 bg-white p-5 shadow-sm sm:p-6`. Hover (only if clickable):
`hover:shadow-lg transition-shadow`.

**Service card content order:** category badge → name (h3) → description (`line-clamp-3`) →
footer row with price (left) and `30 min` + **Book** button (right).

### 5.4 Badge
`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset` + status
colours from §1.2.

### 5.5 Slot picker
Grid: `grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-6`.
- Available: `rounded-full border border-stone-300 bg-white px-3 py-2 text-sm font-medium
  hover:border-brand-500 hover:text-brand-700`
- Selected: `border-brand-600 bg-brand-600 text-white`
- Times shown as `10:30 AM` (12-hour IST).

### 5.6 Alerts and messages (`Alert.jsx`)
`rounded-lg p-4 text-sm` with the status colours + a Lucide icon (`CheckCircle2`, `AlertTriangle`,
`XCircle`, `Info`). Use `role="alert"` for errors.

### 5.7 Modal
Overlay `fixed inset-0 bg-stone-900/50`, panel `w-full max-w-md rounded-2xl bg-white p-6 shadow-lg`.
Closes on Esc and overlay click; focus moves into the modal; title is an `h2`.
Use for confirm dialogs ("Cancel this appointment?") and admin service forms.

### 5.8 Tables (admin)
Wrapper `overflow-x-auto rounded-2xl border border-stone-200 bg-white`. Header row `bg-stone-50`.
Cells `px-4 py-3 text-sm`. Rows divided with `divide-y divide-stone-200`. On mobile, tables scroll
horizontally — never squash columns.

### 5.9 Loading, empty and error states
Every data view must handle all three:
- **Loading:** centred `Spinner` (Lucide `Loader2` with `animate-spin`, `size-6 text-brand-600`) and
  short text ("Loading services…").
- **Empty:** `EmptyState` with a Lucide icon (`size-10 text-stone-400`), a title and one action.
- **Error:** `Alert` (error) with the server message and a **Try again** button.

### 5.10 Navbar and footer
- Navbar: `sticky top-0 z-40 border-b border-stone-200 bg-white/90 backdrop-blur`, height `h-16`.
  Logo left, links right; on mobile a menu button (`Menu` / `X` icons) toggles a dropdown panel.
- Active link: `text-brand-700 font-semibold`; others `text-stone-600 hover:text-stone-900`.
- Admin area uses the same navbar with admin links (Dashboard, Services, Slots, Appointments).
- Footer: `border-t border-stone-200 bg-white py-8 text-sm text-stone-500`, salon name, hours, ©.

---

## 6. Icons (Lucide React)

- Import individually: `import { Calendar } from "lucide-react"`.
- Sizes: `size-4` inline with text/buttons, `size-5` in nav and inputs, `size-6` spinners,
  `size-10` empty states. Keep default stroke width.
- Decorative icons get `aria-hidden="true"`; icon-only buttons need an `aria-label`.

| Meaning | Icon |
|---|---|
| Services | `Scissors` |
| Booking / date | `CalendarDays` |
| Time | `Clock` |
| AI Advisor | `Sparkles` |
| My appointments | `ClipboardList` |
| Dashboard | `LayoutDashboard` |
| Price | `IndianRupee` |
| Cancel / delete | `XCircle` / `Trash2` |
| Complete | `CheckCircle2` |
| Logout | `LogOut` |

---

## 7. Responsive design

- **Mobile first.** Write base classes for phones, then add `sm:`, `md:`, `lg:`.
- Must work from **375 px** wide upwards. Test at 375, 768 and 1280 px.
- Touch targets at least 40 px tall (`py-2.5` buttons satisfy this).
- No horizontal scrolling on pages except inside admin tables.

---

## 8. Accessibility

- Semantic HTML: `header`, `nav`, `main`, `footer`, `button` for actions, `a`/`Link` for navigation.
- Visible focus styles on all interactive elements (never remove outlines without a replacement ring).
- All images have meaningful `alt` (or `alt=""` if decorative).
- Form errors are announced (`aria-invalid`, `aria-describedby`).
- Respect `motion-reduce:` — keep animations subtle (`transition-colors`, `transition-shadow` only).

---

## 9. Content and formatting

- Currency: `formatINR(900)` → **₹900** (`Intl.NumberFormat("en-IN", { style: "currency",
  currency: "INR", maximumFractionDigits: 0 })`).
- Dates: **Thu, 24 Dec 2026**. Times: **10:30 AM**. Always IST; add "IST" in booking summaries.
- Tone: friendly and short. Buttons start with a verb ("Book appointment", "Get recommendations").
- Error messages say what happened and what to do ("This slot was just booked. Please choose another
  time.").
- AI results always show: "Suggestions are generated by AI from our current services."

---

## 10. Don'ts

- No colours, fonts, shadows or radii outside this guide.
- No inline styles, no extra CSS files, no CSS frameworks other than Tailwind v4.
- No `App.css` (delete the Vite boilerplate styles in Phase 0).
- No UI kits, animation libraries or icon sets other than Lucide.
- No `dangerouslySetInnerHTML`.
