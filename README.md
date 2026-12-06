# StatCrime — The Midnight Heist

## Museum exhibition interface

The approved exhibition poster reference has been applied across the live StatCrime frontend. Desktop uses a deep oxblood surround, ivory museum poster, oversized vermilion Bodoni typography, gold SVG picture frames, a central broken-glass exhibit, suspect portraits, a Current Exhibition banner and functioning JOIN INVESTIGATION / CREATE SESSION controls.

The student phone experience uses a matching ivory/red/gold Evidence File layout: framed visual evidence, case story, orange statistical question stripe, true Given/Rule values, six-minute clock, working two-bound and hypothesis answer forms, retry hints, and an evidence locker. Host/projector/hints/voting/final report also share this design. The visual reference is a styling guide; the fictional case facts, six compulsory university statistics analyses, grading and final reveal are unchanged.

## Important: runtime architecture

**Vercel hosts the static frontend only.** API, event sync, image media, database, grading, private answer keys, and live multiplayer rooms remain hosted on Hatchable at https://statcrime-the.hatchable.site. The `vercel.json` rewrites connect both sites; do not shut down Hatchable.

## Files

- `app.js` — StatCrime frontend and new responsive museum templates
- `theme-exhibition.css` — final visual system overriding legacy styles without deleting them
- `ornate-rect.svg`, `ornate-oval.svg` — bundled original vector frame art
- `index.html` — loads styles and application
- `theme-simple.css`, `style.css`, `assignment.js`, `beginner.js` — kept for existing game content and fallback styling
- `vercel.json` — static routes and API/media proxy

GitHub branch `statcrime-live` is isolated from `main`.
