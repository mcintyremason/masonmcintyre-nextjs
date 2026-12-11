import { timingSafeEqual } from 'crypto'
import { NextApiRequest, NextApiResponse } from 'next'

// Shared by the Vercel Cron routes in pages/api/cron: each starts one GitHub Actions workflow,
// since GitHub's own scheduled runs are often hours late. Every workflow keeps its GitHub
// schedule as a backup and skips a run once the day's work is done.
//
// Environment variables (set in Vercel):
// - CRON_SECRET: Vercel Cron sends it as "Authorization: Bearer <CRON_SECRET>"; other callers get 401.
// - BRIEFING_DISPATCH_TOKEN: fine-grained GitHub token with "Actions: read and write" on only the
//   repos below (masonmcintyre-nextjs and news-trading-sim).

const isAuthorized = (header: string | undefined, secret: string) => {
  const given = Buffer.from(header ?? '')
  const expected = Buffer.from(`Bearer ${secret}`)
  return given.length === expected.length && timingSafeEqual(given, expected)
}

// check_time makes the workflow apply the same rules as a scheduled run, unlike a manual run,
// which always runs.
export const cronDispatch =
  (repo: string, workflow: string) => async (req: NextApiRequest, res: NextApiResponse) => {
    const secret = process.env.CRON_SECRET
    const token = process.env.BRIEFING_DISPATCH_TOKEN
    if (!secret || !token) {
      res.status(500).json({ message: 'Not configured' })
      return
    }
    if (!isAuthorized(req.headers.authorization, secret)) {
      res.status(401).json({ message: 'Unauthorized' })
      return
    }

    const response = await fetch(
      `https://api.github.com/repos/${repo}/actions/workflows/${workflow}/dispatches`,
      {
        method: 'POST',
        headers: {
          Accept: 'application/vnd.github+json',
          Authorization: `Bearer ${token}`,
          'X-GitHub-Api-Version': '2022-11-28',
        },
        body: JSON.stringify({ ref: 'main', inputs: { check_time: 'true' } }),
      },
    )

    if (!response.ok) {
      console.error(
        `Dispatch of ${repo} ${workflow} failed`,
        response.status,
        await response.text(),
      )
      res.status(502).json({ message: 'Dispatch failed' })
      return
    }
    res.status(200).json({ message: `${workflow} started` })
  }
