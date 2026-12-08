# [masonmcintyre.com](http://masonmcintyre.com)

My personal website built using [React](reactjs.org/), [Material-UI Component Library](https://material-ui.com/), [traditional CSS](https://developer.mozilla.org/en-US/docs/Web/CSS), and [Next.js](https://nextjs.org/).

## Install dependencies

- `yarn`

## Run application in development mode

- `yarn dev`

## Daily news briefing

A GitHub Action (`.github/workflows/daily-briefing.yml`) generates a briefing every day at 6:00 AM Eastern:

1. `yarn briefing:generate` collects the last ~26 hours from the feeds in `scripts/briefing/sources.ts`, runs two Claude passes (Haiku 5.5 groups, categorizes and ranks stories; Sonnet 5.5 writes one factual summary each for World, US, Business & Markets, Technology, and Environment), and writes `data/briefings/YYYY-MM-DD.json`. Token counts and cost go into that file and `data/briefings/usage.csv`.
2. The file is committed, the site rebuilds, and `/briefing` shows the latest day (`/briefing/YYYY-MM-DD` for past days).

GitHub schedules run in UTC, so the workflow runs at 10:07 and 11:07 UTC, plus a few later fallback times in case GitHub delays or drops a run, and only the first run at or after 6:00 AM Eastern generates the briefing; this keeps it at 6 AM through daylight saving changes. Run it by hand any time from the Actions tab.

Repository secrets: `ANTHROPIC_API_KEY` (required), `GUARDIAN_API_KEY` (optional).

Emailing is built (`yarn briefing:email`) but switched off; see the commented-out step in the workflow.

Locally (Node 26, see `.nvmrc`): `yarn briefing:generate --dry-run` checks the feeds without calling Claude; `yarn briefing:email --preview` writes the email HTML for the latest briefing without sending it.
