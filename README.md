# [masonmcintyre.com](http://masonmcintyre.com)

My personal website built using [React](reactjs.org/), [Material-UI Component Library](https://material-ui.com/), [traditional CSS](https://developer.mozilla.org/en-US/docs/Web/CSS), and [Next.js](https://nextjs.org/).

## Install dependencies

- `yarn`

## Run application in development mode

- `yarn dev`

## Daily news briefing

A GitHub Action (`.github/workflows/daily-briefing.yml`) runs every morning at 10:00 UTC:

1. `yarn briefing:generate` collects the last ~26 hours from the feeds in `scripts/briefing/sources.ts`, runs two Claude passes (Haiku 5.5 groups, categorizes and ranks stories; Sonnet 5.5 writes one factual summary each for World, US, and Business & Markets), and writes `data/briefings/YYYY-MM-DD.json`. Token counts and cost go into that file and `data/briefings/usage.csv`.
2. The file is committed, the site rebuilds, and `/briefing` shows the latest day (`/briefing/YYYY-MM-DD` for past days).
3. `yarn briefing:email` waits for the page to go live, then emails the three summaries with links back to it.

Repository secrets: `ANTHROPIC_API_KEY`, `RESEND_API_KEY`, `BRIEFING_EMAIL_TO` (required); `GUARDIAN_API_KEY`, `BRIEFING_EMAIL_FROM` (optional).

Locally (Node 18+): `yarn briefing:generate --dry-run` checks the feeds without calling Claude; `yarn briefing:email --preview` writes the email HTML for the latest briefing without sending it.
