# Halftone Wordmark Footer

A site footer whose wordmark is set huge, cropped by the bottom edge and printed as a field of halftone dots. The dots part around the pointer on springs and warm in colour as they're pushed; a click sends a shock ring through the word. Above it: studio line, link columns, a hairline and a back-to-top link, over a fine print grain.

- **Source:** 21st.dev (pasted integration prompt)
- **Stack:** React + TypeScript, one file, 2D canvas, scoped `.hwf-` CSS, nothing fetched
- **Install path:** `components/ui/halftone-wordmark-footer.tsx`

## Files
- `halftone-wordmark-footer.tsx`: the component (499 lines)
- `halftone-wordmark-footer.demo.tsx`: demo
- `prompt.md`: the integration prompt (code replaced by pointers to the files)

## Props (all optional)
`wordmark`, `label`, `meta`, `columns`, `backToTop`, `preset` (`night` | `paper` | `ember` | `cobalt`), `palette`, `dotGap` (6), `radius` (80), `crop` (0.2), `grain` (0.5), `interactive`, `fontFamily`, `fontWeight` (800), `monoFamily`, `height` ("560px", must be a definite length), `className`.

## Note
Wrap it in a full-width parent (`w-full`). In a flex container at `width: auto` the canvas collapses to 0 px.
