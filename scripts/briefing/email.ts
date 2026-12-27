// Emails today's summaries (World, US, Business & Markets, AI, Technology, Environment, Pennsylvania development), each linking back to its section on the site.
//
//   yarn briefing:email            waits for the page to be live, then sends
//   yarn briefing:email --preview  writes the email HTML to data/briefings/email-preview.html, sends nothing
//
// Env: RESEND_API_KEY, BRIEFING_EMAIL_TO (required to send)
//      BRIEFING_EMAIL_FROM (optional; defaults to Resend's test sender, which can only
//      deliver to the address your Resend account was created with)
//      SITE_URL (optional; defaults to https://masonmcintyre.com)

import fs from 'fs'
import path from 'path'
import { listBriefingDates, loadBriefing } from '../../lib/briefing/load'
import { BRIEFINGS_DIR, todayInNewYork } from '../../lib/briefing/paths'
import type { Briefing, CategorySummary } from '../../lib/briefing/types'

const SITE_URL = (process.env.SITE_URL || 'https://masonmcintyre.com').replace(/\/$/, '')
const FROM = process.env.BRIEFING_EMAIL_FROM || 'Morning Briefing <onboarding@resend.dev>'
const DEPLOY_WAIT_MINUTES = 15

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

const longDate = (date: string) =>
  new Date(`${date}T12:00:00Z`).toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  })

const buildEmail = (b: Briefing, pageUrl: string) => {
  const font = 'font:16px/1.55 Georgia,serif;color:#1d1d1f;'
  const category = (c: CategorySummary) => `
    <tr><td style="padding:18px 0 6px;border-top:1px solid #d2d2d7;">
      <div style="font:700 13px Helvetica,Arial,sans-serif;letter-spacing:.06em;text-transform:uppercase;color:#1d1d1f;">
        ${esc(c.name)}</div>
      ${c.paragraphs.map((p) => `<p style="margin:10px 0;${font}">${esc(p.text)}</p>`).join('')}
      <a href="${pageUrl}#${c.id}" style="font:600 13px Helvetica,Arial,sans-serif;color:#2a7cc7;text-decoration:none;">
        Sources for ${esc(c.name)} &rarr;</a>
    </td></tr>`

  const html = `<!DOCTYPE html><html><body style="margin:0;background:#f5f5f7;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:24px 12px;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#fff;padding:24px;">
    <tr><td style="padding-bottom:12px;">
      <div style="font:600 12px Helvetica,Arial,sans-serif;letter-spacing:.08em;text-transform:uppercase;color:#2a7cc7;">Morning briefing</div>
      <div style="font:bold 26px Georgia,serif;color:#1d1d1f;margin-top:4px;">${longDate(b.date)}</div>
    </td></tr>
    ${b.categories.map(category).join('')}
    <tr><td style="padding:20px 0 4px;">
      <a href="${pageUrl}" style="display:inline-block;padding:10px 18px;background:#1d1d1f;color:#fff;font:600 15px Helvetica,Arial,sans-serif;text-decoration:none;border-radius:4px;">
        Open on masonmcintyre.com</a>
    </td></tr>
  </table></td></tr></table></body></html>`

  const text = [
    `Morning briefing — ${longDate(b.date)}`,
    ...b.categories.flatMap((c) => [
      '',
      c.name.toUpperCase(),
      ...c.paragraphs.map((p) => p.text),
      `Sources: ${pageUrl}#${c.id}`,
    ]),
  ].join('\n')

  return { subject: `Morning briefing — ${longDate(b.date)}`, html, text }
}

// The page goes live only after the site rebuilds, so wait until it loads before sending.
const waitForPage = async (url: string) => {
  const deadline = Date.now() + DEPLOY_WAIT_MINUTES * 60 * 1000
  while (Date.now() < deadline) {
    try {
      const res = await fetch(url, { method: 'HEAD', signal: AbortSignal.timeout(15000) })
      if (res.ok) return true
    } catch {
      // not up yet
    }
    await new Promise((r) => setTimeout(r, 20000))
  }
  return false
}

const main = async () => {
  const preview = process.argv.includes('--preview')
  const date = preview ? listBriefingDates()[0] : todayInNewYork()
  const briefing = date ? loadBriefing(date) : null
  if (!briefing) throw new Error(`No briefing file for ${date ?? 'any date'}`)

  let pageUrl = `${SITE_URL}/briefing/${briefing.date}`
  const email = buildEmail(briefing, pageUrl)

  if (preview) {
    const file = path.join(BRIEFINGS_DIR, 'email-preview.html')
    fs.writeFileSync(file, email.html)
    console.log(`Subject: ${email.subject}\nWrote ${file}`)
    return
  }

  const { RESEND_API_KEY, BRIEFING_EMAIL_TO } = process.env
  if (!RESEND_API_KEY || !BRIEFING_EMAIL_TO)
    throw new Error('RESEND_API_KEY and BRIEFING_EMAIL_TO must be set')

  console.log(`Waiting for ${pageUrl} to go live…`)
  if (!(await waitForPage(pageUrl))) {
    console.warn(`Page not live after ${DEPLOY_WAIT_MINUTES} min; linking to /briefing instead`)
    pageUrl = `${SITE_URL}/briefing`
    Object.assign(email, buildEmail(briefing, pageUrl))
  }

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: FROM,
      to: BRIEFING_EMAIL_TO.split(',').map((s) => s.trim()),
      subject: email.subject,
      html: email.html,
      text: email.text,
    }),
  })
  if (!res.ok) throw new Error(`Resend error ${res.status}: ${await res.text()}`)
  console.log(`Sent "${email.subject}"`)
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err)
    process.exit(1)
  })
