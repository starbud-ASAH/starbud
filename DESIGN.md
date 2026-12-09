---
version: alpha
name: "Warkop Starbud"
description: |
  Warm editorial UI (referensi feel: Corvo Coffee Roasters — terang, bersih,
  ruang lega, garis halus). Satu sans konsisten (Hanken Grotesk), hierarki tipografi
  tegas, tanpa bayangan dekoratif, permukaan netral. Admin dan situs publik memakai
  bahasa visual yang sama: rapi, proporsional, tidak “AI slop”.
colors:
  paper: "#F6F4F1"
  surface: "#FFFFFF"
  surface-sunken: "#EFEAE3"
  primary: "#1F1B18"
  ink: "#1F1B18"
  ink-muted: "#6F675F"
  border: "#DCD5CC"
  accent: "#8C6E59"
  success: "#2F6B4F"
  error: "#8E3B32"
  on-primary: "#F6F4F1"
  on-surface: "#1F1B18"
typography:
  display-xl:
    fontFamily: "Hanken Grotesk"
    fontSize: 76px
    fontWeight: 400
    lineHeight: 0.95
    letterSpacing: -2.28px
  display-lg:
    fontFamily: "Hanken Grotesk"
    fontSize: 72px
    fontWeight: 400
    lineHeight: 1
    letterSpacing: -2.88px
  display-md:
    fontFamily: "Hanken Grotesk"
    fontSize: 52px
    fontWeight: 400
    lineHeight: 1
    letterSpacing: -1.04px
  display-sm:
    fontFamily: "Hanken Grotesk"
    fontSize: 44px
    fontWeight: 400
    lineHeight: 1
    letterSpacing: -0.88px
  section-title:
    fontFamily: "Hanken Grotesk"
    fontSize: 40px
    fontWeight: 400
    lineHeight: 1.05
    letterSpacing: -0.8px
    textTransform: none
  heading-md:
    fontFamily: "Hanken Grotesk"
    fontSize: 28px
    fontWeight: 400
    lineHeight: 1.2
    letterSpacing: -0.3px
  heading-sm:
    fontFamily: "Hanken Grotesk"
    fontSize: 20px
    fontWeight: 400
    lineHeight: 1.3
    letterSpacing: -0.2px
  body-lg:
    fontFamily: "Hanken Grotesk"
    fontSize: 17px
    fontWeight: 400
    lineHeight: 1.55
    letterSpacing: 0px
  body-md:
    fontFamily: "Hanken Grotesk"
    fontSize: 15px
    fontWeight: 400
    lineHeight: 1.55
    letterSpacing: 0px
  body-sm:
    fontFamily: "Hanken Grotesk"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 1.6
    letterSpacing: 0px
  nav:
    fontFamily: "Hanken Grotesk"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 1.4
    letterSpacing: 0.04em
    textTransform: none
  label:
    fontFamily: "Hanken Grotesk"
    fontSize: 11px
    fontWeight: 500
    lineHeight: 1.3
    letterSpacing: 0.12em
    textTransform: uppercase
  caption:
    fontFamily: "Hanken Grotesk"
    fontSize: 11px
    fontWeight: 400
    lineHeight: 1.4
    letterSpacing: 0.08em
    textTransform: uppercase
rounded:
  none: 0px
  sm: 6px
  md: 8px
  lg: 12px
  full: 9999px
spacing:
  xxs: 4px
  xs: 8px
  sm: 12px
  md: 16px
  lg: 20px
  xl: 24px
  xxl: 32px
  xxxl: 40px
  section: 48px
  band: 56px
borderWidths:
  thin: 1px
  strong: 2px
elevationStrategy: surface-and-rule
themes:
  light:
    bg: "{colors.paper}"
    surface: "{colors.surface}"
    surfaceRaised: "{colors.surface-sunken}"
    text: "{colors.ink}"
    textMuted: "{colors.ink-muted}"
    border: "{colors.border}"
    accent: "{colors.accent}"
    focusRing: "{colors.primary}"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    height: 40px
    padding: "10px 20px"
    rounded: "{rounded.md}"
    font: "{typography.nav}"
  button-secondary:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    borderColor: "{colors.border}"
    borderWidth: "{borderWidths.thin}"
    height: 40px
    padding: "10px 20px"
    rounded: "{rounded.md}"
    font: "{typography.nav}"
  input:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    borderColor: "{colors.border}"
    borderWidth: "{borderWidths.thin}"
    focusBorderColor: "{colors.primary}"
    height: 42px
    padding: "10px 14px"
    rounded: "{rounded.md}"
    font: "{typography.body-md}"
  panel:
    backgroundColor: "{colors.surface}"
    borderColor: "{colors.border}"
    borderWidth: "{borderWidths.thin}"
    padding: "{spacing.xxl}"
    rounded: "{rounded.lg}"
  badge:
    backgroundColor: "{colors.surface-sunken}"
    textColor: "{colors.ink-muted}"
    borderColor: "{colors.border}"
    padding: "4px 10px"
    rounded: "{rounded.full}"
    font: "{typography.label}"
breakpoints:
  - width: 375
    containerWidth: 335
    sidePadding: 20
    gridColumns: 1
  - width: 768
    containerWidth: 728
    sidePadding: 24
    gridColumns: 2
  - width: 1024
    containerWidth: 960
    sidePadding: 32
    gridColumns: 3
  - width: 1280
    containerWidth: 1120
    sidePadding: 48
    gridColumns: 4
  - width: 1440
    containerWidth: 1200
    sidePadding: 64
    gridColumns: 4
---

# Design System: Warkop Starbud

## 1. Visual theme

Warm paper, dark ink, and quiet structure. The interface should read like a
well-set editorial page: generous margins, short lines of text, hairline
rules, and photography with room to breathe. Nothing floats. There are no
drop shadows, gradient washes, or decorative cards.

The reference is a clean coffee-site layout: small labels, large calm
headings, simple rows, and one primary action per view.

## 2. Color

| Token | Hex | Use |
|---|---|---|
| `paper` | `#F6F4F1` | Page background |
| `surface` | `#FFFFFF` | Panels, tables, inputs |
| `surface-sunken` | `#EFEAE3` | Sidebar, quiet containers, badges |
| `ink` / `primary` | `#1F1B18` | Text and primary buttons |
| `ink-muted` | `#6F675F` | Secondary text and inactive labels |
| `border` | `#D8D0C6` | Dividers and outlines |
| `accent` | `#8C6E59` | Sparse emphasis only |
| `success` | `#2F6B4F` | Confirmation text and rule |
| `error` | `#8E3B32` | Error text and rule |

Never invent a colour for a component. Use the tokens above. Never use
default browser blue. Do not use `paper` as text on `surface`.

## 3. Typography

Family: Hanken Grotesk, fallback sans-serif. Weights 400 and 500 only.

- Display sizes keep their negative tracking exactly.
- Page and panel titles are sentence case, not all caps.
- Only navigation, buttons, labels, and metadata are uppercase with tracking.
- Body text stays at 14–16px. Keep paragraphs under 80 characters.
- Use `ink-muted` for supporting lines, never for primary actions.

## 4. Components

### Buttons

Height 40px, radius 10px, uppercase nav type, no shadow.

- Primary: ink fill, paper text. One per view.
- Secondary: paper fill, ink text, 1px border.
- Ghost: transparent, ink text, 1px border on hover/focus.
- Disabled: 0.6 opacity, no movement.
- Button text says the action plainly: "Simpan perubahan", not "Submit".

### Inputs and upload

Inputs are white on paper with a 1px border and a 2px ink focus border.
File inputs are never shown raw. Use a visible control labelled "Pilih gambar"
with a short hint beneath: format and maximum size. After choosing, show the
file name or preview immediately.

### Panels and tables

Panels are white rectangles with a 1px border and 16px radius. No shadow.
Section headers carry a title, one short helper line, and the relevant action.
Tables use hairline row dividers, 14px body text, and generous cell padding.
Empty states tell the user what to do next.

### Notices

Notices use a 2px left rule and one short sentence. They name the outcome and
the next step. Success uses `success`; failure uses `error`. Never use vague
messages such as "Something went wrong".

### Badges

Pill shape, 11px uppercase type, sunken surface, 1px border. Use sparingly
for status only.

## 5. Layout

Spacing base unit is 4px. Use 24px between panels, 32px between major blocks,
and 20px minimum side padding on mobile.

- Sidebar: 248px on desktop, stacked above content below 860px.
- Main content: centred, max width 1440px.
- Narrative areas stay single-column. Use grids only for repeated records.
- Keep at least 24px between a title and its supporting copy.
- Align actions to the right of the section header, or at the panel footer.

## 6. Depth and focus

Depth comes from paper → white → sunken surface and 1px rules. No shadows.
Focus is a 2px ink outline with 2px offset. Disabled elements use 0.6 opacity.
Respect `prefers-reduced-motion`.

## 7. Copy rules

Write in plain Indonesian. Name things by what the user manages, not by the
database field. One element does one job. No emojis, no decorative arrows, no
marketing adjectives, and no "AI-generated" phrasing. An error explains what
happened and how to fix it.

## 8. Responsive

Sidebar collapses above content below 860px. Grids drop to two columns at
860px and one column at 560px. Tables keep a horizontal scroll container with
a readable minimum width. Touch targets stay at least 40px tall.
