---
version: alpha
name: Our Page
description: Private couple website. A bespoke keepsake: paper, a book serif, one muted rose, real shadows only on real objects.
colors:
  page: "#faf7f2"
  page-dark: "#141214"
  text: "#2a2422"
  text-dark: "#f2ebe3"
  sub: "#6d625c"
  sub-dark: "#aba099"
  surface: "#fffdf9"
  surface-dark: "#1e1b1d"
  line: "rgba(70,48,36,.15)"
  line-dark: "rgba(255,238,220,.13)"
  primary: "#d64560"
  success: "#5a7a58"
typography:
  large-title: { fontFamily: "Newsreader, Noto Serif SC, Georgia, serif", fontSize: 46px, fontWeight: 500, letterSpacing: -0.022em }
  section: { fontFamily: "{typography.large-title.fontFamily}", fontSize: 26px, fontWeight: 500 }
  chapter: { fontFamily: "{typography.large-title.fontFamily}", fontSize: 34px, fontWeight: 500 }
  story: { fontFamily: "{typography.large-title.fontFamily}", fontSize: 19px, lineHeight: 1.55 }
  body: { fontFamily: "system-ui, -apple-system, Inter, Segoe UI, sans-serif", fontSize: 16px, lineHeight: 1.5 }
rounded: { print: 2px, sm: 8px, md: 11px, lg: 14px, sheet: 20px }
---

## Overview
It should feel like a journal two people keep, not an app. Quiet page, generous space, the photos and the writing do the talking.

## Colours
- The page is warm paper (light) or warm charcoal (dark) with a very faint grain (`.wall::before`). No blobs, no gradients in the interface.
- One accent, muted rose by default. Use it for the main action, the + button, the tab underline, places and the heart. Selected chips and choices are ink, not accent.
- White text goes on `--accent-btn`. Accent text uses `--accent-ink`.
- Us > Theme offers six papers (`body[data-wall]`) and six muted accents. Old saved colours are mapped by `accentOf()`.

## Type
- Newsreader (Noto Serif SC for Chinese): page titles, section headings, dates, chapter titles, stories, diary, big numbers.
- System sans: buttons, fields, lists, menus, metadata.
- Caveat / LXGW WenKai TC: only where someone would really write by hand (print captions, sticky notes).
- Dates are italic in English and upright in Chinese. No all-caps labels.

## Layout
- One 720px column on computer; bottom bar on phone.
- Lists are rows between hairlines. Do not wrap a list, form or section in a box.
- Home: the cover is a printed picture with the day count underneath, then On this day, then one ruled strip of widgets.
- Our Story reads like a book: print on one side, writing on the other, a hairline between chapters.

## Depth
- `--lift` (tight contact + soft ambient) for prints: photos, polaroids, sticky notes, map.
- `--float` for things above the page: phone bar, pop-ups, toast.
- Everything else is flat.

## Motion
- Tabs and sub-tabs change instantly. No page fades, no staggered entrances.
- Springs are for pop-ups, opening a photo, ticking things off and tapping the heart.
- Respect "reduce motion".

## Icons
Moods, stickers and objects live in `icons.js` (`art()`, `fi()`); controls are line icons (`ic()`). Never emoji.

## Words
Say it the way one of you would: "Keep something", "Write the next chapter", "What shall we do tonight?". Short, plain, no selling. Every new string needs a Chinese line in `i18n.js`.

## Light and dark
`html[data-mode]` is `light` or `dark`. Write `html[data-mode=dark] .thing{}`, never `@media (prefers-color-scheme)`.
