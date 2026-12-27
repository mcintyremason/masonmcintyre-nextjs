# [masonmcintyre.com](http://masonmcintyre.com)

My personal website built using [React](reactjs.org/), [Material-UI Component Library](https://material-ui.com/), [traditional CSS](https://developer.mozilla.org/en-US/docs/Web/CSS), and [Next.js](https://nextjs.org/).

## Install dependencies

- `yarn`

## Run application in development mode

- `yarn dev`

## Daily news briefing

A GitHub Action (`.github/workflows/daily-briefing.yml`) generates a briefing every day starting at 3:00 AM Eastern:

1. `yarn briefing:generate` collects the last ~26 hours from the feeds in `scripts/briefing/sources.ts`, runs two Claude passes (Haiku 5.5 groups, categorizes and ranks stories; Sonnet 5.5 writes one factual summary each for World, US, Business & Markets, AI, Technology, Environment, and Pennsylvania Development, Engineering & Architecture), and writes `data/briefings/YYYY-MM-DD.json`. The Pennsylvania section has its own local feeds, which look back 3 to 7 days and skip articles a recent briefing already linked to. Token counts and cost go into that file and `data/briefings/usage.csv`.
2. The file is committed, the site rebuilds, and `/briefing` shows the latest day (`/briefing/YYYY-MM-DD` for past days).

GitHub schedules run in UTC and are often late, so the workflow runs every hour at :17 and only acts when it's 3:00 AM Eastern or later and that day's briefing doesn't exist yet; a late, dropped or failed run is picked up by the next hour's. Vercel Cron also starts the workflow each morning at 08:00 UTC (3 AM EST / 4 AM EDT) through `pages/api/cron/briefing.ts` (schedule in `vercel.json`), since GitHub's own scheduled runs are often late; whichever run comes first makes the briefing. Run it by hand any time from the Actions tab.

Repository secrets: `ANTHROPIC_API_KEY` (required), `GUARDIAN_API_KEY` (optional), `BRIEFING_DEPLOY_KEY`. Vercel environment variables: `CRON_SECRET` and `BRIEFING_DISPATCH_TOKEN` (a fine-grained GitHub token for this repo and `news-trading-sim` with only Actions: read and write). The same Vercel Cron setup also starts the trading sim's workflow on weekdays at 15:00 UTC (`pages/api/cron/trading-sim.ts`).

Emailing is built (`yarn briefing:email`) but switched off; see the commented-out step in the workflow.

Locally (Node 26, see `.nvmrc`): `yarn briefing:generate --dry-run` checks the feeds without calling Claude; `yarn briefing:email --preview` writes the email HTML for the latest briefing without sending it.
