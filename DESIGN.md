---
version: alpha
name: Our Page
description: Private couple website. Calm, Apple-like, soft glass on a gradient wall, one pink accent.
colors:
  primary: "#ff2d6f"
  primary-ink: "#cc2459"
  secondary: "#a855f7"
  text: "#111114"
  text-dark: "#f5f5f7"
  sub: "rgba(30,30,40,.68)"
  sub-dark: "rgba(235,235,245,.62)"
  surface: "rgba(255,255,255,.9)"
  surface-dark: "rgba(28,28,32,.92)"
  success: "#22c55e"
typography:
  large-title: { fontFamily: "-apple-system, SF Pro Display, Inter, system-ui", fontSize: 34px, fontWeight: 800, letterSpacing: -0.025em }
  section: { fontFamily: "{typography.large-title.fontFamily}", fontSize: 22px, fontWeight: 700, letterSpacing: -0.01em }
  body: { fontFamily: "-apple-system, SF Pro Text, Inter, system-ui", fontSize: 16px, fontWeight: 400, lineHeight: 1.4 }
  caption: { fontFamily: "{typography.body.fontFamily}", fontSize: 13px, fontWeight: 500 }
  label: { fontFamily: "{typography.body.fontFamily}", fontSize: 12px, fontWeight: 700, letterSpacing: 0.05em }
rounded:
  sm: 12px
  md: 20px
  lg: 28px
  pill: 999px
spacing:
  xs: 4px
  sm: 8px
  md: 16px
  lg: 24px
  xl: 40px
components:
  button-primary: { backgroundColor: "{colors.primary}", textColor: "#ffffff", rounded: "{rounded.pill}", height: 52px, typography: "{typography.body}" }
  button-primary-pressed: { backgroundColor: "{colors.primary}" }
  card: { backgroundColor: "{colors.surface}", rounded: "{rounded.md}", padding: 18px }
  link: { textColor: "{colors.primary-ink}" }
---

## Overview
Feels like a calm iPhone app made for two people. Soft and warm, with nothing loud. Motion is smooth and short.

## Colors
- One accent (pink by default; the user can change it in Theme). Use it for the main action and for small highlights only.
- Accent **text** on light backgrounds uses `primary-ink` (a darker accent) so it passes WCAG AA (4.5:1). In dark mode the normal accent is fine.
- Secondary text uses `sub`, tuned to pass AA on both themes.

## Typography
System font (SF Pro on Apple devices). Large titles are tight (−2.5% letter-spacing). Headings use balanced wrapping and paragraphs use pretty wrapping. Numbers use tabular figures.

## Layout
Sidebar on computer, bottom tab bar on phone. Content is one 720px column on every page, so titles and edges never move between tabs. Spacing follows the 4/8/16/24/40 scale.

## Elevation & Depth
Flat cards with a light border. In dark mode cards are smoked glass (translucent over the blurred wall, no extra blur). Real blur is only on the menu/tab bar. Floating things use `--solid`.

## Shapes
Cards use 20px corners, sheets use 28px, and buttons and chips are pills.

## Components
Primary button (pill, accent), secondary button (tinted fill), card, list row, segmented control, collapsible bar (`details.sbar`), date picker (`.dp`), lightbox.

## Scrapbook signature
Memories look like paper: white tilted polaroids, taped notes, and handwriting (Caveat, LXGW WenKai TC for Chinese). Use it only for things the couple made (stories, notes, On this day, the two of them). Menus, forms and settings stay plain.

## Icons
Moods, stickers and reactions are heart characters; birthdays, gifts, plans and notes are colourful objects. Both live in `icons.js` (`art("cake")`, `fi(mood)`). Never emoji. Menu, search, close and other controls stay as line icons (`ic()`).

## Light and dark
`html[data-mode]` is `light` or `dark`, set from Us > Theme (Light, Dark, Auto). Write dark rules as `:where(html[data-mode=dark]) .thing{}`, never `@media (prefers-color-scheme)`.

## Do's and Don'ts
- Do use `--accent-btn` (a deeper accent) behind white text, never `--accent`.
- Do show a visible focus ring (accent, 3px) for keyboard users.
- Do keep press feedback at scale .97–.985 and transitions around .2–.5s.
- Do respect "reduce motion".
- Don't add new colours. Use the accent, or the success green for "done".
- Don't put accent-coloured small text on light backgrounds without using `primary-ink`.
