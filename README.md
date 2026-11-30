# StatCrime — The Midnight Heist

## New simplified museum theme

Version 25 · 30 November 2026

The complete frontend uses a consistent **charcoal, ivory, burgundy and copper** palette. The museum homepage now shows one clean photograph rather than an overlapping collage. The new warm theme is applied across host controls, projector, student phones, quiz forms, evidence locker, clues, voting and the printable instructor results.

The deployment is the **live frontend at https://statcrime-museum.vercel.app**, not an independent API. The six required Advanced Statistics and Probability analyses, three confidence-interval graphs, five evidence files, guided hints, evidence unlocks, and live final conviction remain unchanged.

## Live classroom sequence

1. Host creates a room; classmates join with QR or code.
2. Host starts the investigation. For each task, students read the case, a simple explanation, formula, givens and reference table if needed.
3. Students have up to six minutes and three attempts; correct solutions unlock a physical evidence document, while three incorrect attempts still reveal the clue without awarding a correct score.
4. The class interprets the new clue and advances through six questions across five evidence files.
5. Everyone votes; then the host publishes percentages and reveals the culprit with six worked results and three interval charts.

## Architecture and source

This branch contains only **static public frontend files**: `index.html`, `app.js`, `style.css`, `theme-simple.css`, `assignment.js` and `beginner.js`. The Vercel config forwards API, events and imagery to https://statcrime-the.hatchable.site. Host keys, server-side correct answers, participant data and the database remain on Hatchable. **Keep Hatchable running**.

`theme-simple.css` is an additive design layer; previous markup and stylesheet are retained for rollback. The `statcrime-live` branch is isolated from `main`.

The project is fictional, and statistical evidence does not by itself prove guilt.
