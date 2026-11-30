# StatCrime — The Midnight Heist (Vercel frontend mirror)

Frozen frontend snapshot of the current StatCrime classroom investigation (Hatchable v19, 30 November 2026).

## Deployment

This branch is for **StatCrime only** and does not modify the existing `main` branch of `Zeyad500/Zeyad-`.

Deploy directly to Vercel as a static website (no framework and no build command). The `vercel.json` rewrites send `/api/*`, `/__hatchable/*` and `/media/*` to the working Hatchable origin:

https://statcrime-the.hatchable.site

## Runtime dependency (important)

The real classroom database, server-side answer keys, host access validation, events and voting are **still hosted on Hatchable**. Vercel is an independently hosted frontend but **not yet an independent backend or disaster-recovery copy**. Do not remove the existing Hatchable deployment. This repo intentionally excludes server-side answer keys from a public branch.

## Academic scope

This is the existing game content. The newly provided instructor assignment on confidence intervals and tests of hypotheses has **not** been implemented yet.

## Files

- `index.html`, `app.js`, `style.css` — original frontend snapshot
- `vercel.json` — Vercel routing and backend/media proxy

Future content updates should modify a new reviewed commit rather than silently changing the course mathematics.
