---
version: alpha
name: Our Page
description: Private couple website that looks and behaves like an Apple app (Journal, Photos, Settings).
colors:
  page: "#f9f5f3"
  page-dark: "#17121b"
  surface: "#ffffff"
  surface-dark: "rgba(255,255,255,.075)"
  surface-raised-dark: "#2b2430"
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
Apple structure on a warm, quiet light. System font everywhere, content first.

## Colours
- The page has a soft low-saturation glow (`--g1..3` on `.wall`). Light: warm white with white cards. Dark: midnight plum with smoked-glass cards. Never pure black, never bright blobs.
- One tint (system pink by default). It marks the main button, the current page, links and progress. Text on the tint uses `--accent-btn`; tint-coloured text uses `--accent-ink`.
- Secondary text is `#6c6c70`, not `#8e8e93`: at 13px the lighter grey is too faint on white. `#8e8e93` is for placeholders and icons.
- Us > Theme: six system tints, six tints of the same glow. The swatches preview the current mode. Old saved colours go through `accentOf()`.

## Type
SF Pro / system sans only. Numbers are tabular. Handwriting (Caveat, LXGW WenKai TC) only on sticky notes and polaroid captions. No serif, no italics, no all-caps labels.

## Layout
- Computer: floating frosted side bar, one 780px column. The two are centred together with a 32px gap (`--side`, `--gap`, `--col`). Round + at the bottom right, beside the column. Nothing to add goes in the side bar.
- Phone: frosted bottom bar, round + above it. It never moves; the heart on Home is kept clear of its column.
- Home order: invite strip (until paired), cover, widgets, On this day.
- Photos: three columns, 3px gaps. Notes: writing on the left, board on the right.

## Controls
Buttons are as wide as their words, never full-width bars on a page (forms inside pop-ups may be). Buttons, chips, segmented controls and choices are pills. A selected segment is a raised white thumb (grey in dark), never black or cream. Secondary buttons are a light tint fill.

## Depth
Glass is for the menu only. Cards use `--soft`; pop-ups, menu and toast use `--float`.

## Icons
Hearts (moods, stickers, reactions) are drawn in colour. Every other object is a one-colour line icon in a soft tinted square, coloured by `TINT` in `app.js`. Never emoji.

## Motion
- Page content changes at once; the things that show where you are glide. Menu highlight `transform/width/height` 380ms, segmented and choice pills 360ms, pop-ups 420ms, all `--glide` (.32,.72,0,1).
- Press: scale .96 in 80ms. Release: 340ms `--release` (.34,1.35,.64,1). List rows light up instead of shrinking.
- Pills are placed by `placePills()` (remembers the last step across renders) and the menu by `placeInd(true)`. Load and resize jump, they never glide.
- Respect "reduce motion".

## Date Night Spinner (Plans > Dates)
A picker wheel (`SPIN`, `spinDraw`, `spinUI`). Glides about 3s, slips a third of a row past the idea, springs back, then a few hearts. The block is `data-keep`, so syncing never restarts it. "Plan this date" opens New date with the idea and today filled in. Reduce motion: jumps straight to the result.

## Opening letter (Us > Opening letter)
Draft in `Store.priv.opening` (writer only). Seal copies it to `S().opening[slot]` (one each); the other person sees the envelope once, right after the passcode, before Home. `openLetter(L, {mode})`: `first` marks it opened when the seal is tapped, `replay` and `preview` never do. Seal gives way, flap swings up, letter rises and grows into the page. Title and signature are handwritten, the message is system text. Reduce motion: tap shows the letter at once. An update never reloads the page while it is open.

## Words
Short, warm and plain. Every new string needs a Chinese line in `i18n.js`.

## Light and dark
Write `html[data-mode=dark] .thing{}`, never `@media (prefers-color-scheme)`.
- Memory film (v100): "Play our story" row in Memories. Full screen, oldest first, 5 seconds each, slow zoom, date and title at the bottom. White controls only, no accent colour over photos.
- Add menu (v101): a 262px list that grows out of the round +, which turns into ×. Icon and name only, same on phone and computer. No tiles, no second line of text.
- Memory film styles (v102): Classic, Polaroid, Cinema, Scrapbook. Pill at the top left, last choice remembered on each device. Hand lettering only in Polaroid and Scrapbook. Faces are never cut off: in Cinema the picture glides over what the bars hide, and very tall photos show whole.
- Shape and motion (v103): phone bar has seven equal places with a 10px name under each icon, and only the highlight moves. Pages and sub-pages slide 14px and fade in 220ms, in the direction of the tab. Inner radius = outer radius minus padding. Segmented bars stop at 460px on a computer.
- Liquid glass (v104): only on what floats: side bar, phone bar, round +, add menu, demo bar. Cards, sheets and photos stay solid. Tokens `--lg`, `--lg-menu`, `--lg-rim`, `--lg-sh`, `--drop-rim`. Names on the phone bar must keep 4.5:1 over any photo. Solid when the device asks for less transparency.
- The highlight stretches and settles like a drop. The phone bar shrinks to 92% while scrolling down and comes back on the way up.
- Liquid glass, second pass (v105, `glass.js`): light bends at the rim in Chrome, Edge and Android; Safari gets blur, shine and colour. Rim is clear, the middle is calm so words stay readable. The bright edge turns with the pointer or scrolling. The + swells when pressed. No light circle under the finger: Eugine finds it ugly. The highlight can be dragged along the phone bar and the segmented bars. Never put glass on glass.
- Glass that reacts (v106), from Apple's "Meet Liquid Glass" talk: on a phone the bar turns dark over dark photos and light over bright ones; on a computer the photos beside the side bar colour it, mirrored; the page melts away under the phone bar; switch knobs turn to glass while pressed. Glass stays off content: in-page buttons only get a fine light edge. The computer side bar is as tall as its tabs.
- v107: when the phone bar changes between dark and light, glass and names change together in 0.16s. Over a half bright, half dark background the glass gets thicker instead. In light mode only light and colour reach the side bar, never photo shadows.
- Phone bar (v109, Eugine's choice, replaces v103): the open page is bigger and shows its name beside the icon; the other six are icons only. Width, name and highlight move together in 0.38s. Do not go back to seven equal places.
- Maps (v110): buttons, credit line and pin cards use the page's own light or dark colours. Pins and their cards always open below the search box.
- v111: iPhone: the phone's own calendar opens for dates (not ours on top), date boxes keep their size, no text selection when holding buttons.
- v111: sticky notes sit in two real columns (CSS columns break in Safari).
- v112: Us > Account and security: change email, password and passcode inside the page.
- v113: new accounts need 8+ characters with letters and numbers; long emails wrap; place links have a bigger tap area.
- v114: seven fixes from Antigravity's check (glass lens cache, Today limit, backup check, Chinese messages, offline icon, password rule, reset link button).
- v115: two people can add at the same moment (only changes are sent); backup brings chat back; big photos always fit; search marks; letter can't be closed unopened.
- v116: 8 layout fixes and a glass pass (drop stretches with speed, bar holds the finger, rounder edge on iPhone, better light/dark over photos).
