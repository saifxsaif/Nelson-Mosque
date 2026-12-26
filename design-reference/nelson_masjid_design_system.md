---
name: "Nelson Masjid — Contemporary Islamic Community"
description: "A calm, editorial, architectural design system for the Muslim community and masjid in Nelson, New Zealand, pairing deep forest green and warm ivory with Playfair Display and Manrope."
---

## Overview

The Nelson Masjid design system embodies a welcoming, peaceful, and contemporary Islamic community identity rooted in Aotearoa New Zealand. Inspired by contemporary Islamic architecture, natural timber and stone materials, and calm editorial publishing, it avoids ornate templates in favor of generous whitespace, refined borders, real photography, and crisp typographic hierarchy.

- **Brand Personality:** Welcoming, serene, trustworthy, contemporary, community-grounded.
- **Target Audience:** Local Muslims in Nelson and Tasman, families, youth, elders, and first-time visitors or neighbours seeking prayer times, events, and directions.
- **Design Style:** Calm Editorial Minimalism with subtle architectural geometry, soft tactile surfaces, and high-contrast legibility across all ages.

## Colors

The palette preserves the exact architectural colors specified for Nelson Masjid—anchored by **Deep Forest Green** (`#173F35`) and **Warm Ivory** (`#F8F6F0`)—paired with **Muted Sage Green** (`#829B87`), **Champagne Gold** (`#C5A46D`) used sparingly for sacred highlights and active indicators, and accessible tonal steps derived for borders, subtle containers, and WCAG AA text contrast.

- **Primary (`#173F35`):** Deep forest green used for primary navigation actions, key prayer highlights, and primary buttons with crisp white text (`#FFFFFF`).
- **Background & Surface (`#F8F6F0` / `#FFFFFF`):** Warm ivory canvas with soft white elevated cards and subtle sage-tinted surface containers.
- **Accent (`#C5A46D`):** Muted champagne gold used with restraint for hairline dividers, next-prayer indicators, and subtle geometric motifs.
- **Text (`#252A27` / `#58605D`):** Dark charcoal for primary reading and an accessible deep gray-green (`#58605D`, derived from the muted gray-green `#6C756F` tonal spread) for secondary captions and metadata so every text element clears 4.5:1 contrast.

```yaml
colors:
  deep-forest-green: "#173F35"
  muted-sage-green: "#829B87"
  warm-ivory: "#F8F6F0"
  soft-white: "#FFFFFF"
  champagne-gold: "#C5A46D"
  dark-charcoal: "#252A27"
  muted-gray-green: "#6C756F"
  primary-10: "#002019"
  primary-20: "#0D372D"
  primary-30: "#274E43"
  primary-90: "#C1ECDD"
  primary-95: "#E6F0EC"
  secondary-90: "#CFE9D3"
  secondary-95: "#EBF2EC"
  tertiary-95: "#F7EFE2"
  neutral-90: "#E4E2DD"
  neutral-95: "#F3F1EB"
  outline: "#8B928F"
  outline-variant: "#DCD9D0"
  primary: "#173F35"
  on-primary: "#FFFFFF"
  primary-container: "#E6F0EC"
  on-primary-container: "#173F35"
  secondary: "#829B87"
  on-secondary: "#092012"
  secondary-container: "#EBF2EC"
  on-secondary-container: "#1F3526"
  accent: "#C5A46D"
  on-accent: "#271900"
  accent-container: "#F7EFE2"
  on-accent-container: "#422D01"
  surface: "#F8F6F0"
  surface-container-lowest: "#FFFFFF"
  surface-container-low: "#F3F1EB"
  surface-container: "#EDEAE1"
  surface-container-high: "#E4E2DD"
  on-surface: "#252A27"
  on-surface-variant: "#58605D"
  error: "#BA1A1A"
  on-error: "#FFFFFF"
  error-container: "#FFDAD6"
  on-error-container: "#410002"
  warning: "#755A2A"
  on-warning: "#FFFFFF"
  warning-container: "#FFEED8"
  on-warning-container: "#271900"
  success: "#1F513F"
  on-success: "#FFFFFF"
  success-container: "#CFE9D3"
  on-success-container: "#092012"
```

## Typography

Editorial serif headings in **Playfair Display** bring warmth, dignity, and architectural presence to page titles and section headers. **Manrope** handles all body copy, navigation, prayer tables, and UI controls with open, modern legibility. **Red Hat Mono** provides `tabular-nums` precision for countdown timers and Adhan/Iqama columns.

Every display and headline level above `32px` includes a dedicated `-mobile` counterpart (`<= 32px`) for compact viewports.

```yaml
typography:
  display-lg:
    fontFamily: "Playfair Display"
    fontSize: 56px
    fontWeight: 600
    lineHeight: 64px
    letterSpacing: -0.75px
  display-lg-mobile:
    fontFamily: "Playfair Display"
    fontSize: 32px
    fontWeight: 600
    lineHeight: 40px
    letterSpacing: -0.4px
  display-md:
    fontFamily: "Playfair Display"
    fontSize: 44px
    fontWeight: 600
    lineHeight: 52px
    letterSpacing: -0.5px
  display-md-mobile:
    fontFamily: "Playfair Display"
    fontSize: 28px
    fontWeight: 600
    lineHeight: 36px
    letterSpacing: -0.3px
  headline-lg:
    fontFamily: "Playfair Display"
    fontSize: 36px
    fontWeight: 600
    lineHeight: 44px
    letterSpacing: -0.25px
  headline-lg-mobile:
    fontFamily: "Playfair Display"
    fontSize: 26px
    fontWeight: 600
    lineHeight: 34px
    letterSpacing: -0.2px
  headline-md:
    fontFamily: "Playfair Display"
    fontSize: 28px
    fontWeight: 600
    lineHeight: 36px
    letterSpacing: -0.15px
  headline-sm:
    fontFamily: "Playfair Display"
    fontSize: 22px
    fontWeight: 600
    lineHeight: 30px
    letterSpacing: 0px
  title-lg:
    fontFamily: "Manrope"
    fontSize: 20px
    fontWeight: 600
    lineHeight: 28px
    letterSpacing: -0.1px
  title-md:
    fontFamily: "Manrope"
    fontSize: 17px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: 0px
  title-sm:
    fontFamily: "Manrope"
    fontSize: 15px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0.1px
  body-lg:
    fontFamily: "Manrope"
    fontSize: 17px
    fontWeight: 400
    lineHeight: 28px
    letterSpacing: 0px
  body-md:
    fontFamily: "Manrope"
    fontSize: 15px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0.1px
  body-sm:
    fontFamily: "Manrope"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0.15px
  label-lg:
    fontFamily: "Manrope"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0.1px
  label-md:
    fontFamily: "Manrope"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0.3px
  label-sm:
    fontFamily: "Manrope"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 14px
    letterSpacing: 0.4px
  mono-lg:
    fontFamily: "Red Hat Mono"
    fontSize: 20px
    fontWeight: 500
    lineHeight: 28px
    letterSpacing: 0px
  mono-md:
    fontFamily: "Red Hat Mono"
    fontSize: 15px
    fontWeight: 500
    lineHeight: 22px
    letterSpacing: 0px
```

## Layout & Spacing

Desktop screens use a 12-column centered container (`max-w-7xl`, 1280px) with generous section rhythm and 24px–32px gutters. Mobile screens (`390px`) collapse to a single-column flow with 16px–20px page margins and touch-friendly 44px+ interactive targets. All spacing values derive from a 4px/8px grid.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section-sm: 48px
  section: 72px
  section-lg: 96px
  page-margin: 20px
```

## Elevation & Depth

Hierarchy is established primarily through warm tonal layering (`#F8F6F0` ivory background stepping up to `#FFFFFF` soft white cards and `#E6F0EC` forest-tinted active states) paired with restrained 1px hairline borders (`#DCD9D0`). Shadows are extra-diffused and low-opacity (`0 4px 24px -4px rgba(23, 63, 53, 0.06)`), never heavy or muddy. No backdrop blur or glassmorphism is used on opaque surfaces unless subtle over photography.

## Shapes

Cards, media frames, and buttons use soft, architectural rounding (`12px`–`16px` for cards, `8px`–`10px` for buttons and inputs, `9999px` for status pills and category tags). When nesting a chip or button inside a padded card, step the inner radius down proportionally.

```yaml
rounded:
  sm: 6px
  DEFAULT: 8px
  md: 12px
  lg: 16px
  xl: 24px
  full: 9999px
```

## Motion & Micro-interaction

Transitions are calm, unhurried, and respectful of `prefers-reduced-motion`. Hover states on cards and buttons shift color and subtle elevation smoothly; nothing bounces, pulses decoratively, or animates layout geometry.

```yaml
motion:
  state-change:
    duration: 150ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 280ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 180ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Tone of Voice:** Warm, grounded, respectful, and clear. Write for both lifelong community members and first-time visitors in Nelson.
- **Capitalisation:** Sentence case for body copy, navigation links, and form labels; Title Case for page headlines, prayer names (Fajr, Dhuhr, Asr, Maghrib, Isha, Jumu'ah), and primary CTAs.
- **Placeholder Integrity:** Never invent official Nelson Masjid addresses, phone numbers, or actual astronomical prayer times—use clearly labeled placeholder times (e.g., `Placeholder Timetable`, `05:15 AM*`) and note that timings follow the masjid's approved schedule.
- **Action Labels:** Specific verb-led CTAs (`View Prayer Times`, `Explore Our Community`, `Get Directions`, `Read Full Notice`).

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Table** → `@components/table.html` — `table-standard`, `table-interactive`, `table-selectable`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`
