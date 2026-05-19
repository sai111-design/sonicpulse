# SonicPulse — Design System

> Chrome Extension Popup UI · Design language extracted from Spotify Sound Capsule (May 2026)

---

## 1. Color Palette

### Core Backgrounds
| Token               | Hex       | Usage                                      |
|----------------------|-----------|---------------------------------------------|
| `--bg-primary`       | `#0A0A0A` | App-level background, deepest layer         |
| `--bg-elevated`      | `#1A1A1A` | Cards, modals, elevated surfaces            |
| `--bg-surface`       | `#242424` | List-row hover state, input fields          |
| `--bg-divider`       | `#2A2A2A` | Horizontal rule / section separator         |

### Accent Colors
| Token               | Hex       | Usage                                      |
|----------------------|-----------|---------------------------------------------|
| `--accent-green`     | `#1DB954` | Primary stat numbers, bar-chart fills, CTA  |
| `--accent-blue`      | `#4A85E6` | Rank numbers, comparison %, link text       |
| `--accent-gold`      | `#FFD700` | #1 rank highlight, play-count for top item  |
| `--accent-red`       | `#E04B4B` | Rank-drop arrow (▼)                         |
| `--accent-green-pill`| `#1DB95433` | Pill-badge background (green @ 20% opacity)|

### Text Colors
| Token               | Hex       | Usage                                      |
|----------------------|-----------|---------------------------------------------|
| `--text-primary`     | `#FFFFFF` | Headlines, artist/song names                |
| `--text-secondary`   | `#A7A7A7` | Subtitles, play counts, timestamps          |
| `--text-tertiary`    | `#6A6A6A` | Disabled text, chart axis labels            |
| `--text-green`       | `#1DB954` | Inline stat values inside prose             |
| `--text-blue`        | `#4A85E6` | Inline comparison values, links             |
| `--text-gold`        | `#FFD700` | #1 play-count accent                        |

---

## 2. Typography

**Font stack:** `'Inter', 'Helvetica Neue', Arial, sans-serif`
_(Spotify uses Circular; Inter is the closest open-source equivalent)_

| Token                     | Size  | Weight | Line-Height | Letter-Spacing | Usage                                 |
|---------------------------|-------|--------|-------------|----------------|---------------------------------------|
| `--type-headline-lg`      | 28px  | 800    | 1.15        | -0.02em        | Hero stat ("1,390 minutes")           |
| `--type-headline-md`      | 22px  | 700    | 1.2         | -0.01em        | Section lead ("You played 233…")      |
| `--type-headline-sm`      | 18px  | 700    | 1.25        | 0              | Card titles ("Top songs", nav title)  |
| `--type-body`             | 14px  | 500    | 1.4         | 0              | Artist/song names in lists            |
| `--type-body-sm`          | 12px  | 400    | 1.4         | 0.01em         | Play counts, "2 months in top 5"      |
| `--type-caption`          | 10px  | 500    | 1.3         | 0.03em         | Chart axis labels, micro-metadata     |
| `--type-overline`         | 11px  | 600    | 1.2         | 0.08em         | Section overlines ("May 2026"), CAPS   |

---

## 3. Spacing Rhythm

All spacing follows a **4px base grid**.

| Token        | Value | Usage                                     |
|--------------|-------|-------------------------------------------|
| `--space-xs` | 4px   | Icon-to-text gap, tight internal padding  |
| `--space-sm` | 8px   | Pill internal padding, list-row gap       |
| `--space-md` | 12px  | Card internal padding                     |
| `--space-lg` | 16px  | Section padding, card-to-card gap         |
| `--space-xl` | 24px  | Major section breaks                      |
| `--space-2xl`| 32px  | Top/bottom popup padding                  |

---

## 4. Border Radius

| Token              | Value | Usage                                    |
|---------------------|-------|------------------------------------------|
| `--radius-none`     | 0     | Square album art                         |
| `--radius-sm`       | 4px   | Pill badges, small buttons               |
| `--radius-md`       | 8px   | Cards, elevated surfaces                 |
| `--radius-lg`       | 12px  | Highlight cards, feature cards           |
| `--radius-full`     | 50%   | Circular artist photos, rank badges      |

---

## 5. Component Patterns

### 5.1 Ranked List Row

The primary pattern for Top Artists and Top Songs screens.

```
┌──────────────────────────────────────────────────┐
│  [rank#]  [image]   [title]                  [⋮] │
│           ▼/▲       [subtitle · meta]            │
└──────────────────────────────────────────────────┘
```

| Element          | Spec                                                       |
|------------------|------------------------------------------------------------|
| Container        | Full-width, `padding: 12px 16px`, `border-bottom: 1px solid var(--bg-divider)` |
| Rank Number      | `--type-headline-sm`, `--accent-blue`, width: 24px, right-aligned |
| Rank Change Icon | 10px triangle, `--accent-red` (▼ drop) or `--accent-green` (▲ rise) |
| Image (artist)   | 56×56px circle, `border: 2px solid #333`, `border-radius: 50%` |
| Image (song)     | 56×56px square, `border-radius: 0`, no border             |
| Title            | `--type-body`, `--text-primary`, single-line ellipsis      |
| Subtitle         | `--type-body-sm`, `--text-secondary`, single-line ellipsis |
| Play count       | `--type-body-sm`, `--text-gold` for #1, `--text-secondary` for rest |
| Streak badge     | See §5.5 Pill Badge                                        |
| Overflow icon    | `⋮` vertical dots, `--text-tertiary`, 20px tap-target     |
| Hover state      | `background: var(--bg-surface)`, 150ms ease transition     |

### 5.2 Stat Card

Used for hero metrics (Time Listened, total artists, total songs).

```
┌──────────────────────────────────────┐
│  [overline label]                    │
│  [BIG green number]                  │
│  [chart / visualization area]        │
│  [footnote comparison in blue]       │
└──────────────────────────────────────┘
```

| Element           | Spec                                                     |
|--------------------|---------------------------------------------------------|
| Container          | `background: var(--bg-elevated)`, `border-radius: var(--radius-lg)`, `padding: 20px` |
| Overline label     | `--type-overline`, `--text-secondary`, uppercase         |
| Hero number        | `--type-headline-lg`, `--accent-green`, `font-weight: 800` |
| Prose sentence     | `--type-headline-md`, `--text-primary`, with inline green number |
| Chart area         | Bar chart with `--accent-green` bars on `--bg-primary` bg, height: 100px |
| Comparison metric  | `--type-body`, `--accent-blue` for the percentage, rest in `--text-primary` |
| Divider            | `1px solid var(--bg-divider)`, full-width, `margin: 16px 0` |

### 5.3 Highlight Card (Feature / Unique Combo)

Full-width editorial card used for "A combo as unique as you" and repeat-play callouts.

```
┌──────────────────────────────────────┐
│  [overlapping circular images]       │
│                                      │
│  [bold headline]                     │
│  [body text, 2–3 lines]             │
│  [date range]            [share ↗]  │
└──────────────────────────────────────┘
```

| Element               | Spec                                                   |
|-------------------------|---------------------------------------------------------|
| Container               | `background: var(--bg-elevated)`, `border-radius: var(--radius-lg)`, `padding: 20px`, `margin-bottom: var(--space-lg)` |
| Overlapping images      | 2× 80px circles, offset -20px horizontal overlap, `border: 3px solid var(--bg-elevated)` |
| Headline                | `--type-headline-sm`, `--text-primary`, bold           |
| Body text               | `--type-body`, `--text-secondary`                      |
| Artist name (inline)    | `--text-primary`, `font-weight: 600`, acts as tappable link |
| Date range              | `--type-caption`, `--text-tertiary`                    |
| Share icon              | 18px, `--text-secondary`, right-aligned                |

### 5.4 Countdown Banner

Persistent top banner showing time until next Sound Capsule / SonicPulse refresh.

```
┌──────────────────────────────────────┐
│  ⏱ Next refresh in 12d 4h 22m       │
└──────────────────────────────────────┘
```

| Element           | Spec                                                     |
|--------------------|----------------------------------------------------------|
| Container          | `background: linear-gradient(90deg, #1DB95420, #4A85E620)`, `border-radius: var(--radius-sm)`, `padding: 8px 12px` |
| Icon               | Timer emoji or SVG, 14px, `--accent-green`               |
| Text               | `--type-body-sm`, `--text-secondary`                     |
| Time values        | `--text-primary`, `font-weight: 600`                     |

### 5.5 Pill Badge

Small inline badge for streak/milestone info ("2 months in top 5").

```
┌────────────────────────┐
│  2 months in top 5     │
└────────────────────────┘
```

| Element           | Spec                                                     |
|--------------------|----------------------------------------------------------|
| Container          | `background: var(--accent-green-pill)`, `border-radius: var(--radius-sm)`, `padding: 2px 8px`, `display: inline-flex` |
| Text               | `--type-caption`, `--accent-green`, `font-weight: 500`  |
| Variant (neutral)  | `background: #FFFFFF10`, text: `--text-secondary`        |

### 5.6 Section Header

```
May 2026
```

| Element       | Spec                                                        |
|---------------|-------------------------------------------------------------|
| Text          | `--type-overline`, `--text-secondary`, uppercase            |
| Margin        | `margin-bottom: var(--space-xs)`, `margin-top: var(--space-xl)` |

### 5.7 Navigation Bar

Top bar of the popup.

```
┌──────────────────────────────────────┐
│  [← back]    [Title]        [share] │
└──────────────────────────────────────┘
```

| Element       | Spec                                                        |
|---------------|-------------------------------------------------------------|
| Container     | `height: 48px`, `padding: 0 16px`, `background: var(--bg-primary)`, sticky top |
| Back arrow    | 20px SVG chevron, `--text-primary`                          |
| Title         | `--type-headline-sm`, `--text-primary`, center-aligned      |
| Action icon   | 20px, `--text-secondary`                                    |

---

## 6. Image Treatment

### Artist Photos (Circular)
- **Size:** 56×56px in lists, 80×80px in highlight cards
- **Shape:** `border-radius: 50%`
- **Border:** `2px solid #333333`
- **Fallback:** Gradient circle with initials, `--accent-green` → `--accent-blue`
- **Object fit:** `cover`, center-center

### Album Art (Square)
- **Size:** 56×56px in lists, 120×120px in feature cards
- **Shape:** `border-radius: 0` (sharp square per Spotify convention)
- **Border:** None
- **Shadow:** `0 2px 8px rgba(0,0,0,0.4)` on feature cards only
- **Object fit:** `cover`

### Overlapping Image Group
- Images arranged left-to-right with `-20px` margin-left overlap
- Each image gets `border: 3px solid var(--bg-elevated)` to create visual separation
- `z-index` decreases left → right (leftmost on top)

---

## 7. Interactive States

### List Row Hover
```css
.list-row {
  transition: background-color 150ms ease;
}
.list-row:hover {
  background-color: var(--bg-surface);  /* #242424 */
}
.list-row:active {
  background-color: #2E2E2E;
  transform: scale(0.995);
  transition: transform 80ms ease;
}
```

### Card Hover
```css
.card {
  transition: transform 200ms ease, box-shadow 200ms ease;
}
.card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 16px rgba(29, 185, 84, 0.12);
}
```

### Button / CTA
```css
.btn-primary {
  background: var(--accent-green);      /* #1DB954 */
  color: #000000;
  font-weight: 700;
  border-radius: var(--radius-sm);
  padding: 10px 24px;
  transition: background-color 150ms ease, transform 100ms ease;
}
.btn-primary:hover {
  background: #1ED760;                  /* slightly brighter */
}
.btn-primary:active {
  transform: scale(0.97);
}
```

### Icon Button
```css
.icon-btn {
  opacity: 0.6;
  transition: opacity 150ms ease;
}
.icon-btn:hover {
  opacity: 1;
}
```

---

## 8. Chart Styling

### Bar Chart (Time Listened)
| Property            | Value                              |
|---------------------|------------------------------------|
| Bar color           | `--accent-green` (#1DB954)         |
| Bar width           | 6px per bar, 2px gap               |
| Bar radius          | `2px 2px 0 0` (rounded top only)  |
| Average line        | 1px dashed `--text-secondary`      |
| Axis label          | `--type-caption`, `--text-tertiary`|
| Chart background    | `transparent` (inherits card bg)   |
| Current-day bar     | `--accent-green` full opacity      |
| Zero-day bar        | 2px stub, `--text-tertiary`        |

### Popularity Bar (Top Artists)
| Property            | Value                              |
|---------------------|------------------------------------|
| Active bar color    | `--accent-blue` (#4A85E6)          |
| Inactive bar        | `--text-tertiary` (#6A6A6A)        |
| Bar height          | 24px, 3px width, 2px gap           |

---

## 9. Layout — Chrome Extension Popup

| Property          | Value                                |
|-------------------|--------------------------------------|
| Popup width       | 380px (fixed)                        |
| Popup max-height  | 580px                                |
| Overflow          | `overflow-y: auto`, custom scrollbar |
| Body padding      | `0` (sections manage own padding)    |
| Section padding   | `0 16px`                             |

### Custom Scrollbar
```css
::-webkit-scrollbar {
  width: 4px;
}
::-webkit-scrollbar-track {
  background: var(--bg-primary);
}
::-webkit-scrollbar-thumb {
  background: var(--bg-divider);
  border-radius: 4px;
}
::-webkit-scrollbar-thumb:hover {
  background: var(--text-tertiary);
}
```

---

## 10. Motion & Transitions

| Animation            | Duration | Easing              | Trigger         |
|-----------------------|----------|---------------------|-----------------|
| Card appear           | 300ms    | `ease-out`          | On data load    |
| List stagger          | 80ms     | `ease-out` (per item) | On section open |
| Stat counter          | 600ms    | `ease-in-out`       | On first paint  |
| Hover bg change       | 150ms    | `ease`              | On hover        |
| Active press scale    | 80ms     | `ease`              | On mousedown    |
| Section slide-in      | 250ms    | `cubic-bezier(0.25, 0.46, 0.45, 0.94)` | On navigate |

---

## 11. Iconography

- **Style:** Outline icons, 1.5px stroke, rounded line-caps
- **Size:** 20px default, 16px compact
- **Color:** `--text-secondary` default, `--text-primary` on hover
- **Key icons:** Back chevron (←), Share (↗), Overflow menu (⋮), Timer (⏱), Play (▶), Arrow up (▲), Arrow down (▼)

---

## 12. Accessibility

| Concern                | Approach                                              |
|------------------------|-------------------------------------------------------|
| Contrast ratio         | All text pairs exceed WCAG AA (4.5:1 for body, 3:1 for large) |
| `--text-primary` on `--bg-primary` | #FFFFFF on #0A0A0A = **21:1** ✓              |
| `--accent-green` on `--bg-primary` | #1DB954 on #0A0A0A = **5.7:1** ✓             |
| `--text-secondary` on `--bg-primary` | #A7A7A7 on #0A0A0A = **8.3:1** ✓           |
| Focus indicators       | `outline: 2px solid var(--accent-blue)`, `outline-offset: 2px` |
| Reduced motion         | Respect `prefers-reduced-motion: reduce`              |
| Min tap-target         | 44×44px for interactive elements                      |

---

_Design system v1.0 — extracted from Spotify Sound Capsule May 2026 reference screenshots_
_Target platform: SonicPulse Chrome Extension popup (380×580px)_
