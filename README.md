# StatCrime — The Midnight Heist
### Guided detective edition · 30 November 2026
Official Advanced Statistics and Probability live classroom project.

## Classroom sequence
1. Host creates a room; students join by code / QR.
2. Host starts five evidence files covering six compulsory statistical analyses: 95% confidence intervals for mean, variance and proportion; 5% hypothesis tests for all three.
3. Every question shows a plain-language detective question, brief explanation, three calculation steps, formula, labeled givens, focused reference table and six-minute timer.
4. Students can try up to three times. A correct answer unlocks a tangible physical clue immediately; if all three attempts are wrong, the clue is still released so nobody loses the story, but it is NOT graded correct.
5. Students keep earned records in an evidence locker. After every file, the host opens a short interpretation stage where that file's physical evidence is shown to the whole class.
6. At the end, everyone convicts one suspect; the voting percentages appear before the verified culprit and instructor's six calculations / three interval graphs.

Clues unlock in this order: independent guard radio log, maintenance slip, variance calibration trace, corrected synchronized alarm time, audit exception sheet, redacted vault badge and camera log. The thief's identity is hidden until final reveal. All case names/data are fictional. Statistics points to unreliable measurement; independent records establish the culprit.

## Runtime architecture and limitations
This branch is a Vercel **static frontend mirror**. Vercel hosts index.html, app.js, beginner.js, assignment.js, and style.css. Its vercel.json forwards API, websocket/event tokens and media requests to https://statcrime-the.hatchable.site.

The database, answer verification, server-side answer keys, retries, host authorization and votes **remain on Hatchable**. It is NOT a standalone Vercel backend and must not be deployed without the Hatchable service. Private server data and keys are intentionally NOT committed to this public frontend.

The original 15- and 30-question bank modes remain optional practice. The host can print six required analyses and interval charts at /report/ROOMCODE after creating a room. This route requires the creator's host token; student join codes never give access to instructor answers.

Branch: statcrime-live, isolated from main.
