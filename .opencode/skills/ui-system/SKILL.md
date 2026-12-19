# UI System Skill - HemoLink Design System

## Purpose
Enforce consistent HemoLink branding, accessibility, and component patterns.

## Brand Tokens (styles/theme.css)

```css
:root {
  --paper: #F7F4EF;      /* Background */
  --ink: #0B132B;        /* Primary text */
  --crimson: #C1121F;    /* Primary action, blood */
  --crimson-hover: #9B0F1A;
  --crimson-light: #FEE2E2;
  --teal: #0F766E;       /* Secondary, success */
  --teal-hover: #0D625A;
  --teal-light: #CCFBF1;
  --muted: #64748B;      /* Secondary text */
  --muted-light: #F1F5F9;
  --white: #FFFFFF;
  --shadow-sm: 0 1px 2px rgba(11,19,43,0.05);
  --shadow-md: 0 4px 12px rgba(11,19,43,0.08);
  --shadow-lg: 0 12px 28px rgba(11,19,43,0.12);
  --radius-sm: 6px;
  --radius-md: 10px;
  --radius-lg: 16px;
  --transition: 150ms ease;
  --sidebar-width: 260px;
  --header-height: 64px;
}
```

## Typography
- **Font**: Plus Jakarta Sans (Google Fonts) with system fallback
- **Weights**: 400, 500, 600, 700
- **Scale**: h1 2.25rem, h2 1.75rem, h3 1.375rem, h4 1.125rem, body 1rem, small 0.875rem

## Component Rules

### Buttons
```css
.btn-primary   { background: var(--crimson); color: var(--white); }
.btn-secondary { background: var(--ink); color: var(--white); }
.btn-outline   { border: 2px solid var(--crimson); color: var(--crimson); background: transparent; }
.btn-ghost     { background: transparent; color: var(--ink); }
.btn-danger    { background: var(--crimson); color: var(--white); }
.btn-teal      { background: var(--teal); color: var(--white); }
```
- Sizes: `btn-sm` (0.375rem/0.875rem), default, `btn-lg` (0.875rem/1.75rem)
- Hover: `transform: translateY(-1px)` + shadow
- Focus: visible outline

### Cards
- Background: white
- Border: none
- Radius: var(--radius-lg)
- Shadow: var(--shadow-sm) → var(--shadow-md) on hover

### Forms
- Inputs: 2px border #E2E8F0, radius var(--radius-md), padding 0.625rem 1rem
- Focus: border var(--crimson) + box-shadow 0 0 0 3px var(--crimson-light)
- Labels: font-weight 600, color var(--ink)
- Validation: inline error messages, `isInvalid` prop

### Badges (Blood Groups)
```css
A+  → bg-crimson
A-  → bg-crimson-light text-crimson
B+  → bg-teal
B-  → bg-teal-light text-teal
AB+ → bg-warning text-dark
AB- → bg-warning-subtle text-warning-emphasis
O+  → bg-success
O-  → bg-success-subtle text-success-emphasis
```

### Layout
- **Desktop**: Fixed sidebar (260px) + main content
- **Mobile**: Hamburger menu → slide-over sidebar + top navbar
- **Container**: max-width 1400px, centered, padding 2rem (1.5rem mobile)

### States (All Must Exist)
1. **Loading**: Spinner or skeleton
2. **Empty**: EmptyState component with icon, title, description, action
3. **Error**: Alert component + toast
4. **Success**: Toast notification
5. **Disabled**: Buttons/inputs with reduced opacity

## Custom Components (Required)

### BloodGroupBadge
```jsx
<BloodGroupBadge bloodGroup="O+" size="md" />
```
- Sizes: sm, md, lg
- Uses blood group color mapping

### StockMeter
```jsx
<StockMeter units={15} max={20} label="O+" showLabel />
```
- Progress bar with color thresholds: <25% danger, 25-50% warning, >50% success

### StatusStepper
```jsx
<StatusStepper currentStatus="Approved" showLabels />
```
- Visual timeline: Pending → Approved/Rejected
- Connectors between steps
- Color coding per status

### StatCard
```jsx
<StatCard title="Donors" value={100} icon="bi-people-fill" iconBg="bg-crimson-light text-crimson" />
```
- Icon + value + label
- Optional trend indicator

### Toast
- Context-based: `useToast().showToast(message, type)`
- Types: success, error, warning, info
- Auto-dismiss 4s, top-end position

### ConfirmModal
```jsx
<ConfirmModal show={show} onHide={hide} onConfirm={confirm} title="Delete?" body="Are you sure?" variant="danger" />
```
- Accessible: focus trap, ESC to close, keyboard navigation

### EmptyState
```jsx
<EmptyState icon="bi-search-heart" title="No Donors" description="Try different filters" actionLabel="Clear" onAction={clear} />
```

### PageHeader
```jsx
<div className="page-header">
  <div><h1 className="page-title">Title</h1><p className="page-subtitle">Subtitle</p></div>
  <Button>Action</Button>
</div>
```

## Accessibility (Mandatory)
- Semantic HTML (nav, main, header, footer, section)
- ARIA labels on icon-only buttons
- Focus visible outlines
- Color contrast ≥ 4.5:1
- Keyboard navigation (Tab, Enter, ESC)
- Screen reader friendly (alt text, proper headings)
- Form labels associated with inputs
- Modal focus trap

## Responsive Breakpoints
- Mobile: < 576px
- Tablet: 576px - 991px
- Desktop: ≥ 992px

## Forbidden
- Default Bootstrap purple/blue primary
- Unstyled HTML elements
- Lorem ipsum placeholder text
- Fake buttons (no onClick)
- Missing loading/empty/error states
- Inline styles (use CSS variables/classes)
- Hardcoded colors (use tokens)
- Non-accessible modals/dropdowns