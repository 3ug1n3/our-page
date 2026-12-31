---
version: alpha
name: Our Page
description: Private couple website that looks and behaves like an Apple app (Journal, Photos, Settings).
colors:
  page: "#f2f2f7"
  page-dark: "#000000"
  surface: "#ffffff"
  surface-dark: "#1c1c1e"
  surface-raised-dark: "#2c2c2e"
  fill: "rgba(118,118,128,.12)"
  text: "#000000"
  text-dark: "#ffffff"
  sub: "#6c6c70"
  sub-dark: "#98989f"
  icon-grey: "#8e8e93"
  line: "rgba(60,60,67,.13)"
  primary: "#ff2d55"
  success: "#34c759"
typography:
  large-title: { fontFamily: "-apple-system, BlinkMacSystemFont, SF Pro Display, SF Pro Text, Inter, Segoe UI, sans-serif", fontSize: 34px, fontWeight: 700, letterSpacing: -0.025em }
  section: { fontSize: 20px, fontWeight: 700, letterSpacing: -0.02em }
  headline: { fontSize: 17px, fontWeight: 600 }
  body: { fontSize: 15px, fontWeight: 400 }
  secondary: { fontSize: 13px, fontWeight: 400 }
rounded: { field: 12px, card: 20px, sheet: 26px, control: 999px }
---

## Overview
A grouped grey page with white cards. System font everywhere. Nothing decorative behind the content.

## Colours
- Light: `#f2f2f7` page, white cards, very soft shadow. Dark: black page, `#1c1c1e` cards, no shadow.
- One tint (system pink by default). It marks the main button, the current page, links and progress. Text on the tint uses `--accent-btn`; tint-coloured text uses `--accent-ink`.
- Secondary text is `#6c6c70`, not `#8e8e93`: at 13px the lighter grey is too faint on white. `#8e8e93` is for placeholders and icons.
- Us > Theme: six system tints, six flat backgrounds. No gradients or blobs. Old saved colours go through `accentOf()`.

## Type
SF Pro / system sans only. Numbers are tabular. Handwriting (Caveat, LXGW WenKai TC) only on sticky notes and polaroid captions. No serif, no italics, no all-caps labels.

## Layout
- Computer: floating frosted side bar, one 720px column, round + at the bottom right. No add button in the side bar.
- Phone: frosted bottom bar, round + above it.
- Photos: three columns, 3px gaps. Notes: writing on the left, board on the right.

## Controls
Buttons, chips, segmented controls and choices are pills. A selected segment is a raised white thumb (grey in dark), never black or cream. Secondary buttons are a light tint fill.

## Depth
Glass is for the menu only. Cards use `--soft`; pop-ups, menu and toast use `--float`.

## Icons
Hearts (moods, stickers, reactions) are drawn in colour. Every other object is a one-colour line icon in a soft tinted square, coloured by `TINT` in `app.js`. Never emoji.

## Motion
Tabs and sub-tabs change instantly. Springs are for pop-ups, photos and tapping the heart. Respect "reduce motion".

## Words
Short, warm and plain. Every new string needs a Chinese line in `i18n.js`.

## Light and dark
Write `html[data-mode=dark] .thing{}`, never `@media (prefers-color-scheme)`.
