# Liquid Glass Navbar, "Waterline" (liquid-glass-navbar)

- Author: Guglielmo Giannattasio (https://guglielmogiannattasio.it), Nimbus UI
- Source: pasted from 21st.dev (integration prompt + code)
- Dependencies: React only. Water is a small WebGL shader inside the pill; falls back to a CSS drop without WebGL.
- License: not stated in the code; check the author's terms before commercial use.

A liquid-glass pill navbar: the active drop stretches toward the picked item, splits into droplets on long jumps and merges with a ripple; the cursor lifts a meniscus; each icon plays its own tap animation (glow, spin, plane, drop, wave, pop). Arrow-key navigation, optional synthesized "plip" sound, light/dark tone, reduced-motion aware.

## Icon-only (your request)
Pass `compact` to show icons only. Labels are kept as screen-reader text and aria-labels:

    <LiquidNavbar compact items={[...]} />

On screens narrower than 520px it switches to icons automatically unless `compact={false}`.

## Files in this folder
- liquid-glass-navbar.tsx: the full component source (as pasted, unmodified).
- liquid-glass-navbar.demo.tsx: icon-only demo (`compact` on).
- liquid-glass-navbar.original-demo.tsx: the original demo with text labels.
- prompt.md: the integration prompt, with your "icon and not text" instruction at the top.
