# StatCrime — The Midnight Heist

**Official Advanced Statistics and Probability project · University classroom investigation.**

## Current assignment mode (default)

Five evidence files contain six compulsory mathematical analyses: 95% confidence intervals for the **population mean (μ), variance (σ²), and proportion (p)**, plus hypothesis tests for **μ, σ², and p** at α=0.05. Students calculate both CI limits, or a test statistic and a reject/fail-to-reject decision. Each question has six minutes and is followed by a story inference prompt. The game ends with class conviction percentages, a verified culprit, three labeled confidence interval plots, and six worked answers.

The host has a private printable **Instructor Results** page at `/report/ROOMCODE`; it requires a valid host token held in the browser where the room was created.

Two legacy quiz modes (15 and 30 questions) remain optional practice.

## Deployment architecture

This GitHub branch contains only the **static frontend**, under `index.html`, `app.js`, `style.css`, and `assignment.js`. Vercel hosts those files at **https://statcrime-museum.vercel.app**. The active server functions, participant records, voting, anti-duplicate submission controls and **private answer keys** remain on Hatchable at **https://statcrime-the.hatchable.site**. Rewrites configured in `vercel.json` proxy API, events and images to that service.

**Important:** Vercel is a live frontend mirror, not an independent replacement for the Hatchable database or server. Do not shut down Hatchable. Instructor solutions are intentionally excluded from this public frontend tree.

## Project caution

The StatCrime museum case is fictional, and statistical anomalies do not establish criminal guilt. In this story, clock-error sampling exposes an unreliable alarm system; independent access-card and video records identify the culprit.

Version: StatCrime v21, 2026-11-30. Branch `statcrime-live` is intentionally isolated from `main`.
