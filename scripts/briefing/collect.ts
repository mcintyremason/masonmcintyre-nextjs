import Parser from 'rss-parser'
import type { Lean, Region, SourceStat } from '../../lib/briefing/types'
import { listBriefingDates, loadBriefing } from '../../lib/briefing/load'
import { todayInNewYork } from '../../lib/briefing/paths'
import { MAX_ITEMS_PER_SOURCE, SOURCES, Source, WINDOW_HOURS } from './sources'

// One collected item, the same shape whatever kind of source it came from.
export type Item = {
  id: string
  source: string
  url: string
  title: string
  summary: string
  publishedAt: string | null
  region: Region
  lean: Lean
}

type RawItem = Omit<Item, 'id'>

const USER_AGENT = 'personal-news-briefing/1.0 (+https://masonmcintyre.com/briefing)'
const SUMMARY_MAX = 400
const GUARDIAN_SUMMARY_MAX = 1500

const rss = new Parser({ timeout: 20000, headers: { 'User-Agent': USER_AGENT } })

const clean = (text: string | undefined, max: number) =>
  (text || '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, max)

const fetchJson = async (url: string) => {
  const res = await fetch(url, {
    headers: { 'User-Agent': USER_AGENT },
    signal: AbortSignal.timeout(20000),
  })
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  return res.json()
}

const fromRss = async (s: Source): Promise<RawItem[]> => {
  const feed = await rss.parseURL(s.url!)
  return feed.items.map((i) => ({
    source: s.name,
    url: i.link || '',
    title: clean(i.title, 300),
    summary: clean(i.contentSnippet || i.content || i.summary, SUMMARY_MAX),
    publishedAt: i.isoDate || (i.pubDate ? new Date(i.pubDate).toISOString() : null),
    region: s.region,
    lean: s.lean,
  }))
}

// Bluesky's public AppView needs no account for reading public posts.
const fromBluesky = async (s: Source): Promise<RawItem[]> => {
  const url =
    'https://public.api.bsky.app/xrpc/app.bsky.feed.getAuthorFeed' +
    `?actor=${encodeURIComponent(s.handle!)}&limit=60&filter=posts_no_replies`
  const data = await fetchJson(url)
  return (data.feed || [])
    .filter((f: any) => !f.reason) // skip reposts
    .map((f: any) => {
      const post = f.post
      const external = post.embed?.external
      const rkey = String(post.uri).split('/').pop()
      return {
        source: s.name,
        // Prefer the article the post links to; fall back to the post itself.
        url: external?.uri || `https://bsky.app/profile/${s.handle}/post/${rkey}`,
        title: clean(external?.title || post.record?.text, 300),
        summary: clean(
          [post.record?.text, external?.description].filter(Boolean).join(' — '),
          SUMMARY_MAX,
        ),
        publishedAt: post.record?.createdAt || post.indexedAt || null,
        region: s.region,
        lean: s.lean,
      }
    })
}

const fromGuardian = async (s: Source, since: Date): Promise<RawItem[]> => {
  const params = new URLSearchParams({
    section: s.section!,
    'from-date': since.toISOString().slice(0, 10),
    'order-by': 'newest',
    'page-size': String(MAX_ITEMS_PER_SOURCE),
    'show-fields': 'trailText,bodyText',
    'api-key': process.env.GUARDIAN_API_KEY!,
  })
  const data = await fetchJson(`https://content.guardianapis.com/search?${params}`)
  return (data.response?.results || []).map((r: any) => ({
    source: s.name,
    url: r.webUrl,
    title: clean(r.webTitle, 300),
    summary: clean(
      [r.fields?.trailText, r.fields?.bodyText].filter(Boolean).join(' — '),
      GUARDIAN_SUMMARY_MAX,
    ),
    publishedAt: r.webPublicationDate || null,
    region: s.region,
    lean: s.lean,
  }))
}

const label = (s: Source) =>
  s.type === 'guardian'
    ? `${s.name} (${s.section})`
    : s.type === 'bluesky'
      ? `${s.name} (Bluesky)`
      : s.name

const urlKey = (url: string) => url.split('?')[0].replace(/\/$/, '')

// Articles linked from the last week's briefings, not counting today's (so a re-run can use
// the same articles again).
const recentlyLinked = (now: Date) => {
  const today = todayInNewYork(now)
  const dates = listBriefingDates()
    .filter((d) => d < today)
    .slice(0, 7)
  return new Set(
    dates.flatMap((d) =>
      (loadBriefing(d)?.categories || []).flatMap((c) =>
        c.paragraphs.flatMap((p) => p.sources.map((s) => urlKey(s.url))),
      ),
    ),
  )
}

export const collect = async (now = new Date()) => {
  const since = new Date(now.getTime() - WINDOW_HOURS * 3600 * 1000)
  const hasGuardianKey = Boolean(process.env.GUARDIAN_API_KEY)

  const active = SOURCES.filter((s) => {
    if (s.type === 'guardian') return hasGuardianKey
    if (s.skipWhenGuardianKey) return !hasGuardianKey
    return true
  })

  // Fetch every source in parallel. A failing source is logged and skipped, never fatal.
  const results = await Promise.allSettled(
    active.map((s) =>
      s.type === 'rss'
        ? fromRss(s)
        : s.type === 'bluesky'
          ? fromBluesky(s)
          : fromGuardian(s, since),
    ),
  )

  const linked = recentlyLinked(now)
  const stats: SourceStat[] = []
  const seen = new Set<string>()
  const items: Item[] = []

  results.forEach((r, i) => {
    const s = active[i]
    if (r.status === 'rejected') {
      stats.push({
        name: label(s),
        items: 0,
        ok: false,
        error: String(r.reason?.message || r.reason),
      })
      return
    }
    const from = s.windowHours ? new Date(now.getTime() - s.windowHours * 3600 * 1000) : since
    const kept = r.value
      .filter((it) => it.title && it.url)
      .filter((it) => !it.publishedAt || new Date(it.publishedAt) >= from)
      .filter((it) => !s.windowHours || !linked.has(urlKey(it.url)))
      .sort((a, b) => (b.publishedAt || '').localeCompare(a.publishedAt || ''))
      .filter((it) => {
        const key = urlKey(it.url)
        if (seen.has(key)) return false
        seen.add(key)
        return true
      })
      .slice(0, MAX_ITEMS_PER_SOURCE)
    kept.forEach((it) => items.push({ ...it, id: `i${items.length + 1}` }))
    stats.push({ name: label(s), items: kept.length, ok: true })
  })

  return { items, stats }
}
