import { timingSafeEqual } from 'crypto'
import { NextApiRequest, NextApiResponse } from 'next'

// Called once a day by Vercel Cron (see vercel.json) to start the daily briefing workflow on time,
// since GitHub's own scheduled runs are often late. The GitHub schedule stays on as a backup;
// whichever run comes first makes the briefing and the rest stop at the workflow's "Check time".
//
// Environment variables (set in Vercel):
// - CRON_SECRET: Vercel Cron sends it as "Authorization: Bearer <CRON_SECRET>"; other callers get 401.
// - BRIEFING_DISPATCH_TOKEN: fine-grained GitHub token for this repo only, "Actions: read and write".
const WORKFLOW_URL =
  'https://api.github.com/repos/mcintyremason/masonmcintyre-nextjs/actions/workflows/daily-briefing.yml/dispatches'

const isAuthorized = (header: string | undefined, secret: string) => {
  const given = Buffer.from(header ?? '')
  const expected = Buffer.from(`Bearer ${secret}`)
  return given.length === expected.length && timingSafeEqual(given, expected)
}

const handler = async (req: NextApiRequest, res: NextApiResponse) => {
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

  // check_time makes the workflow apply the same rules as a scheduled run (not before 3 AM
  // Eastern, and nothing to do if today's briefing exists), unlike a manual run, which always runs.
  const response = await fetch(WORKFLOW_URL, {
    method: 'POST',
    headers: {
      Accept: 'application/vnd.github+json',
      Authorization: `Bearer ${token}`,
      'X-GitHub-Api-Version': '2022-11-28',
    },
    body: JSON.stringify({ ref: 'main', inputs: { check_time: 'true' } }),
  })

  if (!response.ok) {
    console.error('Dispatch failed', response.status, await response.text())
    res.status(502).json({ message: 'Dispatch failed' })
    return
  }
  res.status(200).json({ message: 'Briefing workflow started' })
}

export default handler
