# PrepMaster — UI Design System

**Version:** 1.0  
**Design direction:** Soft Minimalist + Modern Enterprise Dashboard  
**Theme:** Light-first, dark panels as accents  
**Primary platforms:** Desktop back-office, responsive tablet/mobile  
**Frontend target:** React, Tailwind CSS 4, shadcn/ui, Pines UI (selectively), Lucide React

---

## 1. Product and UX direction

PrepMaster is a restaurant back-office and operations management application. Its primary audience is restaurant owners, administrators, managers, and operational staff. The product supports operational, financial, and service workflows. Customer-facing ordering may exist as a separate flow; the back-office must not look like a generic analytics-only dashboard.

### Design principles

1. **Operational clarity first.** Prioritize orders, kitchen progress, deliveries, revenue, and exceptions over decorative content.
2. **Scan before reading.** Use clear headings, aligned values, concise labels, and predictable table structures.
3. **Quiet visual language.** Use a restrained palette, thin borders, restrained shadows, and limited accent color.
4. **Consistent interaction.** Reuse the same button, input, badge, table, and card patterns throughout the product.
5. **Responsive, not merely compressed.** On narrow screens, reorganize complex tables and navigation rather than shrinking everything.
6. **Motion with purpose.** Short transitions communicate state changes; avoid decorative animation.

## 2. Color system

The provided brand palette is retained and organized by semantic role.

| Token | Hex | Role |
|---|---|---|
| `--background` | `#F8F8F8` | Main app canvas |
| `--surface` | `#FFFFFF` | Cards, forms, tables, dialogs |
| `--foreground` | `#1F1F1F` | Primary text and controls |
| `--primary` | `#1F1F1F` | Primary actions, selected navigation, strong emphasis |
| `--primary-foreground` | `#FFFFFF` | Text on primary |
| `--brand-accent` | `#D8B76F` | Brand highlight, small selected markers, premium accents |
| `--info` | `#1AA6A3` | Informational state and selected operational indicators |
| `--success` | `#567D58` | Success and positive performance |
| `--border` | `#E9E9E9` | Dividers, input and card borders |
| `--muted` | `#F1F1F1` | Subtle fills and hover surfaces |
| `--muted-foreground` | `#858585` | Secondary text |
| `--dark-panel` | `#171717` | Dark feature panels, not the default page background |

### Approximate visual distribution

- 60% soft white canvas (`#F8F8F8`)
- 20% white surfaces (`#FFFFFF`)
- 10% dark ink (`#1F1F1F` / `#171717`)
- 6% warm gold (`#D8B76F`)
- 2% teal (`#1AA6A3`)
- 2% muted green (`#567D58`)

These are visual guidelines, not a strict per-screen pixel calculation. Most pages should remain predominantly neutral. Gold is an accent, **not** the default color for every primary button. Black remains the primary action color for stronger contrast and a more grounded enterprise feel.

### Status colors

| Status | Background | Foreground |
|---|---|---|
| Pending | `#F5EBD4` | `#88651F` |
| Paid | `#E5EEE5` | `#567D58` |
| Cooking | `#F3EBDD` | `#9A7135` |
| Ready | `#E2F1EF` | `#1A817D` |
| Delivering | `#E5EBF5` | `#48658D` |
| Delivered | `#E5EEE5` | `#567D58` |
| Cancelled | `#F5E7E7` | `#A64E4E` |

Never communicate status through color alone. Include readable text labels and, where useful, a small icon.

## 3. Typography

**Primary typeface:** Geist (fallback: Inter, system-ui, sans-serif).

| Role | Size | Weight | Guidance |
|---|---:|---:|---|
| Page title | 24–28px | 600 | One per page |
| Section title | 16–18px | 600 | Clear section hierarchy |
| KPI value | 24–30px | 600 | Tabular numerals |
| Body | 14px | 400 | Default interface copy |
| Table | 13–14px | 400–500 | Compact but readable |
| Label | 12–13px | 500 | Muted, concise |
| Helper text | 12px | 400 | Secondary information |

Use sentence case. Avoid all-caps for ordinary navigation and headings. Do not use multiple display fonts or bold every label. Use `font-variant-numeric: tabular-nums` for money, counts, and timestamps.

## 4. Layout and navigation

### Desktop shell

- Fixed sidebar: **248px expanded**, approximately **76px collapsed**.
- Sidebar can collapse to icon rail; retain tooltips and accessible labels.
- Main header: approximately **68px** high.
- Main content padding: **28–32px** on desktop.
- Main canvas: `#F8F8F8`; cards and content surfaces: white.
- Use a 12-column grid where useful; avoid forcing every section into equal cards.

### Navigation groups

Suggested information architecture (adapt labels and visibility to actual permissions):

**Overview**
- Dashboard

**Operations**
- Orders
- Kitchen Operations
- Deliveries
- Menu Management

**Management**
- Finance
- Inventory
- Employees
- Reports

**System**
- Settings
- Help / Support (if included in product scope)

Do not show menu items a role cannot access. Active navigation uses a subtle neutral fill, dark text, and a small brand marker; avoid large saturated sidebars.

### Dashboard content hierarchy

1. Page title, short contextual subtitle, date/shift context.
2. KPI row: Revenue, Orders, Active Orders, Average Order Value.
3. Main analysis row: revenue trend and order status / operational summary.
4. Operational queue: recent orders or kitchen progress.
5. Secondary information: delivery summary, low-stock alerts, or service exceptions.

The dashboard should answer: **How is the restaurant performing, and what needs attention now?** Do not fill the page with charts that do not support a decision.

## 5. Component recipes

### Stat card

- Surface: white.
- Border: `1px solid var(--border)`.
- Radius: 14–16px.
- Padding: 20–24px.
- Label: 12–13px muted.
- Value: 24–30px semibold, tabular numerals.
- Trend: compact text plus directional icon and semantic color.
- Optional icon container: small, quiet, neutral or pale accent.
- Hover: subtle border/background change only; no lift unless the card is clickable.

### Data table

- Header: muted text, subtle neutral surface optional.
- Row height: 52–60px depending on density.
- Horizontal separators only; avoid heavy vertical grid lines.
- Hover: `#F7F7F7` or equivalent subtle tint.
- Numeric values right-aligned; dates and statuses consistently aligned.
- Provide loading skeleton, empty state, error state, and pagination.
- Empty state includes a concise explanation and a relevant CTA only if the user can act.
- On mobile: use a deliberate horizontal-scroll container or transform rows into compact cards when the data fields support it.

### Status pill / badge

- Compact pill with 11–12px medium text.
- Use a pale semantic background and darker text.
- Avoid fully saturated backgrounds.
- Maintain consistent padding and radius.
- Include text labels; do not rely on color alone.

### Buttons

- Primary: dark fill, white text; height 40–44px; radius 9–10px.
- Secondary: white fill, neutral border, dark text.
- Tertiary/ghost: transparent with clear hover state.
- Destructive: reserved for destructive actions and confirmation flows.
- Disabled state must remain legible.
- Include visible keyboard focus ring.

### Inputs

- Height 42–44px.
- White surface, subtle border, radius 9–10px.
- Labels remain visible above fields; placeholders are examples, not labels.
- Error text sits near the relevant field and is not conveyed by red border alone.
- Provide focus, disabled, invalid, and read-only states.

### Dark information panel

- Use `#171717` or `#1F1F1F`.
- White primary text; secondary text with sufficient contrast.
- Use gold sparingly for a small highlight or key metric.
- Reserve for one important feature or summary per viewport, not every card.

## 6. Login page

### Layout

Use a responsive split-screen layout on desktop:

- **Main form area:** white / soft-white, focused and calm.
- **Brand panel:** dark surface with restrained gold detail, a short product statement, and a subtle abstract brand motif.
- Keep the form width around 380–440px.
- On mobile, remove the split panel and show a compact brand header above the form.

### Form behavior

- Brand mark and “Welcome back” heading.
- Short supporting sentence.
- Email/username and password fields.
- Show/hide password control.
- Remember me only if supported by authentication behavior.
- Forgot password link only if recovery exists.
- Primary sign-in button with loading and disabled states.
- Inline validation and server error message.
- Do not expose test credentials or a quick-fill panel in production.

### Development-only Quick Fill

If the team needs demo credentials for local development, implement them behind a development-only flag or local environment condition. Do not render the panel in production builds. Never hardcode real credentials into the client bundle.

## 7. Motion and interaction

- General transitions: 120–180ms.
- Use ease-out for entering and ease-in for exiting.
- Sidebar collapse: 180–220ms, preserve content alignment.
- Dropdown/popover: subtle fade and 4–6px movement.
- Dialog: fade plus very small scale transition.
- Button: color/border transition; no bounce.
- KPI value updates: optional subtle number transition only when it improves comprehension.
- Respect `prefers-reduced-motion: reduce`.
- Avoid parallax, animated gradients, large spring effects, and long page transitions.

## 8. Iconography

Use **Lucide React** consistently.

- Default size: 18px for navigation and controls; 16px for compact inline icons; 20px for prominent actions.
- Stroke width: around 1.75–2.
- Use outline icons; do not mix filled and outline icon families randomly.
- Pair unfamiliar icons with visible labels.
- Decorative icons should not compete with data.

## 9. Accessibility and usability

Target WCAG 2.2 AA where applicable.

- Normal text contrast: at least 4.5:1.
- Large text contrast: at least 3:1.
- Visible focus indicator for keyboard users.
- Interactive target size: aim for at least 40–44px where practical.
- Every form control has a programmatic label.
- Use semantic landmarks, headings, buttons, and table markup.
- Provide accessible names for icon-only controls.
- Do not use color as the only status indicator.
- Ensure keyboard access for sidebar, dropdowns, dialogs, and forms.
- Respect reduced-motion preference.
- Keep error messages specific and associated with the relevant field.

## 10. Responsive behavior

- **Desktop (≥ 1024px):** fixed collapsible sidebar and multi-column dashboard.
- **Tablet (768–1023px):** sidebar defaults to collapsed/icon rail; dashboard grid reduces to fewer columns.
- **Mobile (< 768px):** use a mobile navigation pattern (drawer or compact top navigation); stack KPI cards; prioritize operational tasks; tables scroll horizontally or convert to cards.
- Login split-screen becomes a single-column form on mobile.
- Never make body content overflow horizontally.

## 11. Frontend implementation guidance

- React components should be reusable and composable.
- Use shadcn/ui for accessible primitives (Dialog, Dropdown Menu, Select, Input, Tabs, Tooltip, Table) where appropriate.
- Use Pines UI only where it adds a useful pattern; avoid mixing two libraries for the same component without a clear reason.
- Tailwind CSS 4 owns layout and styling.
- Lucide React owns iconography.
- Keep design tokens centralized in CSS variables and map them into the Tailwind theme.
- Prefer semantic variants (`success`, `warning`, `info`, `destructive`) over arbitrary one-off colors.
- Keep UI state and business logic separate from presentational components.

## 12. Design quality guardrails

**Do**
- Keep large areas neutral.
- Use black for strong hierarchy and primary actions.
- Use gold as a small brand signature.
- Use consistent spacing, radius, and border treatment.
- Make operational exceptions easy to notice.
- Use realistic restaurant data and labels.

**Do not**
- Add gradients to every card.
- Use glassmorphism as a default surface.
- Put a large icon in every KPI card.
- Use excessive rounded pills and oversized radii.
- Add charts without a decision-making purpose.
- Use multiple unrelated font families.
- use bright gold as the default background for primary buttons.
- Make the dashboard look like a generic crypto/fintech template.
