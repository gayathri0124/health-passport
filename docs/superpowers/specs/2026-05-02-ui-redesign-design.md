# Health Passport — Full UI Redesign Design Spec

**Approach:** Full Visual Rearchitecture (Option B)
**Palette:** Midnight Navy + Coral (rose-500)
**Mode:** Dark-first app, light provider view

---

## 1. Design System & Color Tokens

### Color Palette

| Role | Hex | Tailwind Class |
|------|-----|----------------|
| Page background | `#080D1A` | `bg-slate-950` |
| Sidebar / nav bg | `#0D1424` | `bg-[#0D1424]` (custom) |
| Card surface | `#111827` | `bg-gray-900` |
| Card elevated | `#1A2235` | `bg-slate-900` |
| Primary CTA | `#F43F5E` | `bg-rose-500` |
| CTA hover | `#E11D48` | `bg-rose-600` |
| CTA shadow | `rgba(244,63,94,0.25)` | `shadow-rose-500/25` |
| Primary text | `#F8FAFC` | `text-slate-50` |
| Secondary text | `#94A3B8` | `text-slate-400` |
| Muted text | `#475569` | `text-slate-600` |
| Success | `#10B981` | `text-emerald-500` |
| Warning | `#F59E0B` | `text-amber-500` |
| Danger | `#EF4444` | `text-red-500` |
| Border subtle | `#1E293B` | `border-slate-800` |
| Border default | `#334155` | `border-slate-700` |

### Typography
- Font: Inter (Next.js default)
- Large headings: `font-light tracking-tight` for editorial feel
- Section labels: `text-[11px] font-medium uppercase tracking-widest text-slate-500`
- Monospace (IDs, codes): `font-mono text-slate-400`

### Elevation & Shadows
- Cards: `shadow-lg shadow-black/40`
- CTAs: `shadow-lg shadow-rose-500/25`
- Modals/overlays: `shadow-2xl shadow-black/60`

### Motion & Interaction
- All interactive elements: `transition-all duration-200`
- Button press: `active:scale-[0.98]`
- Card hover: `hover:border-slate-600 hover:bg-gray-800/80`
- Loading: `animate-pulse` skeleton loaders

### Border Radius
- Cards: `rounded-2xl` (default)
- Buttons, inputs: `rounded-xl`
- Badges/pills: `rounded-full`
- Small chips: `rounded-lg`

---

## 2. Navigation & Global Layout

### Desktop Sidebar (unchanged width: 240px)
- Background: `bg-[#0D1424]` with `border-r border-slate-800`
- Logo: `w-8 h-8 bg-gradient-to-br from-rose-400 to-rose-600 rounded-lg` icon box + "Health Passport" `text-slate-50 font-semibold text-sm` + "Medical Records" `text-slate-500 text-[11px]`
- Nav items inactive: `text-slate-400 hover:bg-white/8 hover:text-slate-50`
- Nav items active: `bg-white/8 text-slate-50 font-medium` + `absolute left-0 w-0.5 h-full bg-rose-500` accent bar
- Bottom: patient initials `bg-slate-800 rounded-xl px-3 py-2` showing first 2 letters of patient name from session, beside "Sign out" text button `text-slate-500 hover:text-slate-300`

### Mobile Bottom Bar
- Background: `bg-slate-950 border-t border-slate-800`
- Active indicator: small coral dot above icon (`bg-rose-500 rounded-full w-1 h-1 mx-auto mb-0.5`)
- Icons only (no text labels) for cleaner look — same SVG icons as current nav, just without the label `<p>` beneath
- 5 items: Home (house), Records (clipboard), Add (plus circle), Emergency (heart), Share (QR grid)

### Page Backgrounds
- All authenticated app pages: `bg-slate-950`
- Auth pages: `bg-slate-950` with subtle radial gradient
- Provider view: `bg-slate-50` (light, for clinical readability)

### Content Cards
- Default: `bg-gray-900 border border-slate-800 rounded-2xl shadow-lg shadow-black/30`
- Hover: `hover:border-slate-600 hover:bg-gray-800/80 transition-all duration-200`
- Active/selected: `border-rose-500/50 bg-rose-950/20`

### Container Widths
- Auth pages: `max-w-sm`
- Share, emergency: `max-w-xl`
- Dashboard, records: `max-w-5xl`
- Provider view: `max-w-2xl`
- Inner padding: `px-5 sm:px-7`

---

## 3. Landing Page

### Structure
- Full `bg-slate-950` background
- Radial coral glow: `bg-[radial-gradient(ellipse_at_top,_rgba(244,63,94,0.12)_0%,_transparent_60%)]`
- Top bar: logo left + "Sign in →" ghost button right (`border border-slate-700 text-slate-300`)

### Hero
- Status badge: `bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs` with green pulse dot
- Headline: `text-5xl sm:text-6xl font-light tracking-tight text-slate-50` — "Health" normal, "Passport" in `text-rose-400`
- Subtitle: `text-slate-400 text-lg max-w-md`

### Feature Cards (3-card grid replacing pills)
- Each: `bg-gray-900 border border-slate-800 rounded-2xl p-5`
- Icon: `w-10 h-10 bg-rose-500/10 border border-rose-500/20 rounded-xl` with coral SVG icon
- Label: `text-slate-50 font-semibold text-sm`
- Description: `text-slate-400 text-xs`
- Content: "PIN only — no email", "6 languages auto-translated", "Works offline"

### CTAs
- Primary: `bg-rose-500 hover:bg-rose-600 text-white rounded-xl h-12 font-medium shadow-lg shadow-rose-500/25`
- Secondary: `border border-slate-700 text-slate-300 hover:border-slate-500 rounded-xl h-12`

---

## 4. Auth Pages

### Shared Auth Layout
- Background: `bg-slate-950` with radial gradient (`from-slate-900 to-slate-950`)
- Header bar: dark `bg-slate-950 border-b border-slate-800` with back arrow + logo
- Form card: `bg-gray-900 border border-slate-800 rounded-2xl shadow-xl shadow-black/50 p-6`

### Input Fields
- `bg-slate-950 border border-slate-700 text-slate-50 placeholder:text-slate-600 rounded-xl h-11`
- Focus: `focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20`
- Label: `text-slate-300 text-sm font-medium`

### Select Dropdowns
- `bg-slate-950 border border-slate-700 text-slate-50 rounded-xl h-11`
- Same focus treatment as inputs

### PinInput Component
- Box: `bg-slate-950 border-2 rounded-xl w-14 h-14`
- Empty: `border-slate-700 text-slate-600`
- Focused: `border-rose-400`
- Filled: `border-rose-500 text-slate-50`

### Error State
- `bg-red-950 border border-red-800 rounded-xl text-red-400`

### Register Step Indicator
- Completed dot: `w-2 h-2 bg-rose-500 rounded-full`
- Active pill: `w-6 h-2 bg-rose-500 rounded-full`
- Pending dot: `w-2 h-2 bg-slate-700 rounded-full`
- Step label: `text-rose-400 text-xs uppercase tracking-widest`

### Register Info Cards
- Step 2 info: `bg-slate-800 border border-slate-700 rounded-xl p-4 text-slate-300`
- Step 3 warning: `bg-amber-950 border border-amber-800 rounded-xl p-4 text-amber-300`

### Submit Button
- `bg-rose-500 hover:bg-rose-600 active:scale-[0.98] text-white rounded-xl h-11 font-medium transition-all duration-200`
- Disabled: `opacity-40 cursor-not-allowed`

---

## 5. Dashboard (Bento Grid)

### Patient Hero Strip
- Background: `bg-gradient-to-br from-rose-950/40 via-gray-900 to-slate-950`
- Coral glow: `bg-[radial-gradient(ellipse_at_top_left,_rgba(244,63,94,0.15)_0%,_transparent_50%)]`
- Nationality tag: `text-rose-400 text-xs uppercase tracking-widest font-medium`
- Patient name: `text-3xl font-light text-slate-50 tracking-tight`

### Bento Grid Layout
Desktop: `grid grid-cols-4 gap-4`
Mobile: single column stack

**Tiles:**

| Tile | Grid Span | Design |
|------|-----------|--------|
| Blood Type | `col-span-1` | `bg-gray-900 border border-slate-800 rounded-2xl p-5` — blood type `text-5xl font-bold text-rose-400`, label `text-slate-500 text-xs uppercase` |
| Records Count | `col-span-1` | Same treatment, count `text-5xl font-bold text-slate-50` |
| Critical Allergy | `col-span-2` | `bg-red-950 border border-red-900/60 rounded-2xl p-5` — pulse dot, allergy name bold, "DO NOT GIVE" badge |
| Emergency Card | `col-span-1` | `bg-gradient-to-br from-rose-500 to-rose-700 rounded-2xl p-5 text-white` |
| Share via QR | `col-span-1` | `bg-gray-900 border border-slate-800 rounded-2xl p-5` — coral QR icon |
| Passport ID | `col-span-2` | `bg-slate-900 border border-slate-800 rounded-2xl p-5` — monospace ID, copy button |
| Recent Records | `col-span-4` | Full-width, dark cards with type color left border (`border-l-2`) |

### Record List Items (dashboard)
- `bg-gray-900 border border-slate-800 rounded-xl px-4 py-3 border-l-4 [type-color]`
- Type color borders: `border-rose-500` allergy, `border-emerald-500` medication, `border-blue-500` vaccination, `border-amber-500` condition, `border-slate-600` visit
- Hover: `hover:border-slate-600 hover:bg-gray-800 transition-all duration-200`

### Empty State
- Centered: coral-tinted icon `bg-rose-500/10 border border-rose-500/20 rounded-2xl w-16 h-16`
- Headline: `text-slate-300 font-semibold`
- CTA: coral button

---

## 6. Records Pages

### Records List — Timeline View
- Spine: `border-l-2 border-slate-800` running down left side of container
- Type dot: colored circle on spine matching type color
- Sticky group headers: `text-xs text-slate-500 uppercase tracking-widest sticky top-0 bg-slate-950 py-2`
- Record card: `bg-gray-900 border border-slate-800 border-l-4 [type-color] rounded-2xl px-4 py-3.5`
- Hover: `hover:border-slate-600 hover:bg-gray-800 transition-all duration-200`

### Severity Badges (dark variants)
- `life-threatening`: `bg-red-950 text-red-400 border border-red-900 rounded-full`
- `severe`: `bg-orange-950 text-orange-400 border border-orange-900 rounded-full`
- `moderate`: `bg-yellow-950 text-yellow-400 border border-yellow-900 rounded-full`
- `mild`: `bg-emerald-950 text-emerald-400 border border-emerald-900 rounded-full`

### Add Record Page
- Type selector grid: `grid grid-cols-2 gap-3`
- Type tile: `bg-gray-900 border border-slate-800 rounded-2xl p-6 hover:border-rose-500/50 hover:bg-gray-800 transition-all duration-200`
- Active type: `border-rose-500 bg-rose-950/30`
- Icon box: `w-10 h-10 rounded-xl bg-[type-color]/10 border border-[type-color]/20 flex items-center justify-center`
- Form: wrapped in `bg-gray-900 border border-slate-800 rounded-2xl p-5`
- Inputs: dark treatment (same as auth inputs)
- Severity pills: dark inactive, coral-filled active

### Record Detail Page
- Top gradient strip: `h-1 bg-gradient-to-r from-[type-color] to-transparent rounded-t-2xl`
- Main card: `bg-gray-900 border border-slate-800 rounded-2xl`
- Section labels: `text-[11px] text-slate-500 uppercase tracking-widest`
- Values: `text-slate-50 text-sm`
- Delete button: `border border-red-900 text-red-400 hover:border-red-700 hover:text-red-300 rounded-xl`

---

## 7. Emergency Card

### Page
- Background: `bg-slate-950` with subtle red vignette `bg-[radial-gradient(ellipse_at_top,_rgba(239,68,68,0.08)_0%,_transparent_50%)]`
- Page header: dark, minimal — red pulse dot + "Emergency Card" `text-slate-50`

### Card Component
- Stays **white/light** for maximum medical legibility: `bg-white border-4 border-red-500 rounded-2xl`
- Blood type: `text-6xl font-black text-red-600`
- "DO NOT GIVE" badge: `bg-red-600 text-white` — unchanged
- Critical allergy section: `bg-red-50 border-b border-red-200`
- Download button: `bg-slate-900 border border-slate-700 text-slate-300 hover:border-slate-500 rounded-xl`

---

## 8. Share Page

### Language Selector
- Button inactive: `bg-gray-900 border border-slate-700 text-slate-300 rounded-xl h-11 hover:border-slate-500`
- Button active: `bg-rose-500/10 border border-rose-500 text-rose-400`

### Info Chips
- `bg-slate-900 border border-slate-800 rounded-xl py-3 px-2` with coral SVG icons

### Generate Button
- `bg-rose-500 hover:bg-rose-600 text-white rounded-xl h-11 shadow-lg shadow-rose-500/25`
- Loading spinner: white border spinner

### QR Display
- `bg-white p-4 rounded-2xl inline-block` (white island on dark page)
- URL text: `text-slate-600 font-mono text-xs`
- "Generate new code" button: `border border-slate-700 text-slate-400 hover:border-slate-500 rounded-xl`

---

## 9. Provider View (Light Mode)

### Layout
- Background: `bg-slate-50` (light — clinical environment readability)
- Header: `bg-slate-900 text-white` dark band
- Patient name: `text-2xl font-semibold text-white tracking-tight`
- Meta chips: `bg-white/10 border border-white/15 rounded-lg` (same as before)
- Coral metadata chips for views/expiry

### Record Cards (light)
- `bg-white border border-slate-100 rounded-xl px-4 py-3.5 shadow-sm`
- Left border accent: `border-l-4 [type-color]`
- Severity badges: light variants (same as current)
- Hover: `hover:border-slate-300 hover:shadow-md transition-all duration-200`

### Footer
- `bg-white border border-slate-100 rounded-xl text-center text-slate-400`

---

## Files To Change

| File | Change Type |
|------|-------------|
| `components/layout/BottomNav.tsx` | Full rewrite — navy sidebar, coral active bar, mobile dark bar |
| `app/page.tsx` | Full rewrite — dark hero, feature cards, coral CTAs |
| `app/(auth)/login/page.tsx` | Full rewrite — dark card, dark inputs, coral button |
| `app/(auth)/register/page.tsx` | Full rewrite — dark steps, coral progress, dark form |
| `components/auth/PinInput.tsx` | Update colors — dark bg, rose active states |
| `app/dashboard/page.tsx` | Full rewrite — bento grid, gradient hero, type-colored records |
| `app/records/page.tsx` | Full rewrite — timeline view, dark cards, sticky headers |
| `app/records/add/page.tsx` | Full rewrite — dark type grid, dark form, coral severity |
| `app/records/[id]/page.tsx` | Full rewrite — dark card, gradient strip, dark delete |
| `app/emergency/page.tsx` | Rewrite page shell — card component stays white |
| `components/emergency/EmergencyCard.tsx` | Minor updates — download button dark style |
| `app/share/page.tsx` | Full rewrite — dark language grid, coral QR button |
| `app/view/[token]/page.tsx` | Targeted update — left-border type accents, card hover |
