import type { Lean, Region } from '../../lib/briefing/types'

// Every source the daily briefing pulls from. To add one, add a line here.
//
// type:
//   rss      - an RSS/Atom feed URL (no key needed)
//   bluesky  - a Bluesky handle, read through the free public API (no account needed)
//   guardian - The Guardian Open Platform API; only used when GUARDIAN_API_KEY is set
//
// region: where the source mostly reports on. The model still decides each story's region.
// lean:   rough editorial lean. Only used to keep the source list balanced across the spectrum;
//         it is never shown to the summarizing model or on the page.
//
// Feeds checked 2026-12-07 (AI feeds 2026-12-19). Not included: AP and Reuters RSS (discontinued; both are pulled
// from Bluesky instead), France 24 and Guardian RSS (block automated requests), WSJ RSS
// (stale since Jan 2025), NHK English (no working feed found), State Department (refuses
// requests that identify as a bot; its news still reaches us through the outlets above).

export type Source = {
  name: string
  type: 'rss' | 'bluesky' | 'guardian'
  url?: string // rss
  handle?: string // bluesky
  section?: string // guardian
  region: Region
  lean: Lean
  // Skip this source when the Guardian API key is present (avoids duplicates).
  skipWhenGuardianKey?: boolean
  // Look back this far instead of WINDOW_HOURS. Articles a recent briefing already linked to
  // are dropped, so the overlap doesn't repeat them.
  windowHours?: number
}

// Pennsylvania feeds: general local news, and the slower feeds mostly about building and design.
const LOCAL_WINDOW_HOURS = 72
const SPECIALIST_WINDOW_HOURS = 7 * 24

export const SOURCES: Source[] = [
  // --- Wire services (via Bluesky) ---
  {
    name: 'Associated Press',
    type: 'bluesky',
    handle: 'apnews.com',
    region: 'mixed',
    lean: 'center',
  },
  { name: 'Reuters', type: 'bluesky', handle: 'reuters.com', region: 'mixed', lean: 'center' },

  // --- The Guardian: API when a key is set, otherwise its Bluesky account ---
  {
    name: 'The Guardian',
    type: 'guardian',
    section: 'world',
    region: 'world',
    lean: 'center-left',
  },
  { name: 'The Guardian', type: 'guardian', section: 'us-news', region: 'us', lean: 'center-left' },
  {
    name: 'The Guardian',
    type: 'guardian',
    section: 'business',
    region: 'mixed',
    lean: 'center-left',
  },
  {
    name: 'The Guardian',
    type: 'guardian',
    section: 'environment',
    region: 'mixed',
    lean: 'center-left',
  },
  {
    name: 'The Guardian',
    type: 'bluesky',
    handle: 'theguardian.com',
    region: 'mixed',
    lean: 'center-left',
    skipWhenGuardianKey: true,
  },

  // --- US news ---
  {
    name: 'NPR',
    type: 'rss',
    url: 'https://feeds.npr.org/1001/rss.xml',
    region: 'us',
    lean: 'center-left',
  },
  {
    name: 'NPR Politics',
    type: 'rss',
    url: 'https://feeds.npr.org/1014/rss.xml',
    region: 'us',
    lean: 'center-left',
  },
  {
    name: 'PBS NewsHour',
    type: 'rss',
    url: 'https://www.pbs.org/newshour/feeds/rss/headlines',
    region: 'us',
    lean: 'center',
  },
  {
    name: 'CBS News',
    type: 'rss',
    url: 'https://www.cbsnews.com/latest/rss/main',
    region: 'us',
    lean: 'center-left',
  },
  {
    name: 'ABC News',
    type: 'rss',
    url: 'https://abcnews.go.com/abcnews/topstories',
    region: 'us',
    lean: 'center-left',
  },
  {
    name: 'New York Times (US)',
    type: 'rss',
    url: 'https://rss.nytimes.com/services/xml/rss/nyt/US.xml',
    region: 'us',
    lean: 'center-left',
  },
  {
    name: 'Politico',
    type: 'rss',
    url: 'https://rss.politico.com/politics-news.xml',
    region: 'us',
    lean: 'center-left',
  },
  {
    name: 'The Hill',
    type: 'rss',
    url: 'https://thehill.com/news/feed/',
    region: 'us',
    lean: 'center',
  },
  {
    name: 'BBC US & Canada',
    type: 'rss',
    url: 'https://feeds.bbci.co.uk/news/world/us_and_canada/rss.xml',
    region: 'us',
    lean: 'center',
  },
  {
    name: 'Fox News Politics',
    type: 'rss',
    url: 'https://moxie.foxnews.com/google-publisher/politics.xml',
    region: 'us',
    lean: 'right',
  },
  {
    name: 'National Review',
    type: 'rss',
    url: 'https://www.nationalreview.com/feed/',
    region: 'us',
    lean: 'right',
  },
  {
    name: 'Washington Examiner',
    type: 'rss',
    url: 'https://www.washingtonexaminer.com/feed/',
    region: 'us',
    lean: 'right',
  },

  // --- US government (official statements) ---
  {
    name: 'White House',
    type: 'rss',
    url: 'https://www.whitehouse.gov/news/feed/',
    region: 'us',
    lean: 'official',
  },
  {
    name: 'White House Presidential Actions',
    type: 'rss',
    url: 'https://www.whitehouse.gov/presidential-actions/feed/',
    region: 'us',
    lean: 'official',
  },
  {
    name: 'Department of Defense',
    type: 'rss',
    url: 'https://www.defense.gov/DesktopModules/ArticleCS/RSS.ashx?ContentType=1&Site=945&max=10',
    region: 'world',
    lean: 'official',
  },

  // --- World news ---
  {
    name: 'BBC World',
    type: 'rss',
    url: 'https://feeds.bbci.co.uk/news/world/rss.xml',
    region: 'world',
    lean: 'center',
  },
  {
    name: 'New York Times (World)',
    type: 'rss',
    url: 'https://rss.nytimes.com/services/xml/rss/nyt/World.xml',
    region: 'world',
    lean: 'center-left',
  },
  {
    name: 'Washington Post (World)',
    type: 'rss',
    url: 'https://feeds.washingtonpost.com/rss/world',
    region: 'world',
    lean: 'center-left',
  },
  {
    name: 'Fox News World',
    type: 'rss',
    url: 'https://moxie.foxnews.com/google-publisher/world.xml',
    region: 'world',
    lean: 'right',
  },
  {
    name: 'Al Jazeera',
    type: 'rss',
    url: 'https://www.aljazeera.com/xml/rss/all.xml',
    region: 'world',
    lean: 'center-left',
  },
  {
    name: 'DW (Germany)',
    type: 'rss',
    url: 'https://rss.dw.com/rdf/rss-en-all',
    region: 'world',
    lean: 'center',
  },
  {
    name: 'South China Morning Post',
    type: 'rss',
    url: 'https://www.scmp.com/rss/91/feed',
    region: 'world',
    lean: 'center',
  },
  {
    name: 'The Economist',
    type: 'rss',
    url: 'https://www.economist.com/international/rss.xml',
    region: 'world',
    lean: 'center',
  },
  {
    name: 'UN News',
    type: 'rss',
    url: 'https://news.un.org/feed/subscribe/en/news/all/rss.xml',
    region: 'world',
    lean: 'official',
  },
  // --- Technology ---
  {
    name: 'The Guardian',
    type: 'guardian',
    section: 'technology',
    region: 'mixed',
    lean: 'center-left',
  },
  {
    name: 'Ars Technica',
    type: 'rss',
    url: 'https://feeds.arstechnica.com/arstechnica/index',
    region: 'mixed',
    lean: 'center',
  },
  {
    name: 'TechCrunch',
    type: 'rss',
    url: 'https://techcrunch.com/feed/',
    region: 'mixed',
    lean: 'center',
  },
  {
    name: 'The Verge',
    type: 'rss',
    url: 'https://www.theverge.com/rss/index.xml',
    region: 'mixed',
    lean: 'center-left',
  },
  {
    name: 'BBC Technology',
    type: 'rss',
    url: 'https://feeds.bbci.co.uk/news/technology/rss.xml',
    region: 'mixed',
    lean: 'center',
  },
  {
    name: 'New York Times (Technology)',
    type: 'rss',
    url: 'https://rss.nytimes.com/services/xml/rss/nyt/Technology.xml',
    region: 'mixed',
    lean: 'center-left',
  },
  {
    name: 'Fox News Tech',
    type: 'rss',
    url: 'https://moxie.foxnews.com/google-publisher/tech.xml',
    region: 'mixed',
    lean: 'right',
  },

  // --- AI: news coverage (models, uses, industry) ---
  {
    name: 'New York Times (AI)',
    type: 'rss',
    url: 'https://www.nytimes.com/svc/collections/v1/publish/https://www.nytimes.com/spotlight/artificial-intelligence/rss.xml',
    region: 'mixed',
    lean: 'center-left',
  },
  {
    name: 'TechCrunch (AI)',
    type: 'rss',
    url: 'https://techcrunch.com/category/artificial-intelligence/feed/',
    region: 'mixed',
    lean: 'center',
  },
  {
    name: 'The Verge (AI)',
    type: 'rss',
    url: 'https://www.theverge.com/rss/ai-artificial-intelligence/index.xml',
    region: 'mixed',
    lean: 'center-left',
  },
  {
    name: 'Wired (AI)',
    type: 'rss',
    url: 'https://www.wired.com/feed/tag/ai/latest/rss',
    region: 'mixed',
    lean: 'center-left',
  },
  {
    name: 'MIT Technology Review (AI)',
    type: 'rss',
    url: 'https://www.technologyreview.com/topic/artificial-intelligence/feed',
    region: 'mixed',
    lean: 'center',
  },
  {
    name: 'The Decoder',
    type: 'rss',
    url: 'https://the-decoder.com/feed/',
    region: 'mixed',
    lean: 'center',
  },
  {
    name: 'STAT Health Tech',
    type: 'rss',
    url: 'https://www.statnews.com/category/health-tech/feed/',
    region: 'us',
    lean: 'center',
  },

  // --- AI: politics and policy ---
  {
    name: 'Politico Technology',
    type: 'rss',
    url: 'https://rss.politico.com/technology.xml',
    region: 'us',
    lean: 'center-left',
  },
  {
    name: 'The Hill Technology',
    type: 'rss',
    url: 'https://thehill.com/policy/technology/feed/',
    region: 'us',
    lean: 'center',
  },
  {
    name: 'Washington Examiner (Technology)',
    type: 'rss',
    url: 'https://www.washingtonexaminer.com/policy/technology/feed/',
    region: 'us',
    lean: 'right',
  },
  {
    name: 'Nextgov (AI)',
    type: 'rss',
    url: 'https://www.nextgov.com/rss/artificial-intelligence/',
    region: 'us',
    lean: 'center',
  },

  // --- AI: model makers (their own announcements; Anthropic has no working feed) ---
  {
    name: 'OpenAI',
    type: 'rss',
    url: 'https://openai.com/news/rss.xml',
    region: 'mixed',
    lean: 'official',
  },
  {
    name: 'Google AI',
    type: 'rss',
    url: 'https://blog.google/technology/ai/rss/',
    region: 'mixed',
    lean: 'official',
  },
  {
    name: 'Google DeepMind',
    type: 'rss',
    url: 'https://deepmind.google/blog/rss.xml',
    region: 'mixed',
    lean: 'official',
  },
  {
    name: 'Meta',
    type: 'rss',
    url: 'https://about.fb.com/news/feed/',
    region: 'mixed',
    lean: 'official',
  },
  {
    name: 'Mistral AI',
    type: 'rss',
    url: 'https://mistral.ai/rss.xml',
    region: 'mixed',
    lean: 'official',
  },

  // --- Environment (The Guardian's environment section is above) ---
  {
    name: 'BBC Science & Environment',
    type: 'rss',
    url: 'https://feeds.bbci.co.uk/news/science_and_environment/rss.xml',
    region: 'mixed',
    lean: 'center',
  },
  {
    name: 'New York Times (Climate)',
    type: 'rss',
    url: 'https://rss.nytimes.com/services/xml/rss/nyt/Climate.xml',
    region: 'mixed',
    lean: 'center-left',
  },
  {
    name: 'Inside Climate News',
    type: 'rss',
    url: 'https://insideclimatenews.org/feed/',
    region: 'mixed',
    lean: 'left',
  },
  {
    name: 'Mongabay',
    type: 'rss',
    url: 'https://news.mongabay.com/feed/',
    region: 'world',
    lean: 'center-left',
  },
  {
    name: 'Washington Examiner (Energy & Environment)',
    type: 'rss',
    url: 'https://www.washingtonexaminer.com/policy/energy-and-environment/feed/',
    region: 'us',
    lean: 'right',
  },
  {
    name: 'NOAA',
    type: 'rss',
    url: 'https://www.noaa.gov/rss.xml',
    region: 'us',
    lean: 'official',
  },

  // --- Pennsylvania land development, engineering and architecture ---
  // Local outlets publish little on this each day, so these look back further (see
  // the two window constants above). Feeds checked 2026-12-26. Not included: The Morning Call, Reading Eagle
  // and other sites that refuse automated requests, and the Pennsylvania Bulletin (no feed found).
  {
    name: 'Philadelphia YIMBY',
    type: 'rss',
    url: 'https://phillyyimby.com/feed',
    region: 'pennsylvania',
    lean: 'center',
    windowHours: SPECIALIST_WINDOW_HOURS,
  },
  {
    name: 'WHYY (Urban Planning)',
    type: 'rss',
    url: 'https://whyy.org/categories/urban-planning/feed/',
    region: 'pennsylvania',
    lean: 'center-left',
    windowHours: SPECIALIST_WINDOW_HOURS,
  },
  {
    name: 'Hidden City Philadelphia',
    type: 'rss',
    url: 'https://hiddencityphila.org/feed/',
    region: 'pennsylvania',
    lean: 'center',
    windowHours: SPECIALIST_WINDOW_HOURS,
  },
  {
    name: 'WESA (Development & Transportation)',
    type: 'rss',
    url: 'https://www.wesa.fm/development-transportation.rss',
    region: 'pennsylvania',
    lean: 'center-left',
    windowHours: SPECIALIST_WINDOW_HOURS,
  },
  {
    name: 'NEXTpittsburgh',
    type: 'rss',
    url: 'https://nextpittsburgh.com/feed/',
    region: 'pennsylvania',
    lean: 'center',
    windowHours: SPECIALIST_WINDOW_HOURS,
  },
  {
    name: 'PublicSource (Pittsburgh)',
    type: 'rss',
    url: 'https://www.publicsource.org/feed/',
    region: 'pennsylvania',
    lean: 'center-left',
    windowHours: LOCAL_WINDOW_HOURS,
  },
  {
    name: 'Lehigh Valley Business',
    type: 'rss',
    url: 'https://www.lvb.com/feed/',
    region: 'pennsylvania',
    lean: 'center',
    windowHours: SPECIALIST_WINDOW_HOURS,
  },
  {
    name: 'Central Penn Business Journal (Real Estate)',
    type: 'rss',
    url: 'https://www.cpbj.com/category/real-estate/feed/',
    region: 'pennsylvania',
    lean: 'center',
    windowHours: SPECIALIST_WINDOW_HOURS,
  },
  {
    name: 'WITF',
    type: 'rss',
    url: 'https://www.witf.org/feed/',
    region: 'pennsylvania',
    lean: 'center-left',
    windowHours: LOCAL_WINDOW_HOURS,
  },
  {
    name: 'StateCollege.com',
    type: 'rss',
    url: 'https://statecollege.com/feed/',
    region: 'pennsylvania',
    lean: 'center',
    windowHours: LOCAL_WINDOW_HOURS,
  },
  {
    name: 'PennLive',
    type: 'rss',
    url: 'https://www.pennlive.com/arc/outboundfeeds/rss/category/news/?outputType=xml',
    region: 'pennsylvania',
    lean: 'center',
    windowHours: LOCAL_WINDOW_HOURS,
  },
  {
    name: 'Spotlight PA',
    type: 'rss',
    url: 'https://www.spotlightpa.org/feeds/full.xml',
    region: 'pennsylvania',
    lean: 'center',
    windowHours: LOCAL_WINDOW_HOURS,
  },
  {
    name: 'Pennsylvania Capital-Star',
    type: 'rss',
    url: 'https://penncapital-star.com/feed/',
    region: 'pennsylvania',
    lean: 'center-left',
    windowHours: LOCAL_WINDOW_HOURS,
  },
  {
    name: 'PA Environment Digest',
    type: 'rss',
    url: 'https://paenvironmentdaily.blogspot.com/feeds/posts/default?alt=rss',
    region: 'pennsylvania',
    lean: 'center-left',
    windowHours: LOCAL_WINDOW_HOURS,
  },
  {
    name: 'REBusinessOnline (Northeast)',
    type: 'rss',
    url: 'https://www.rebusinessonline.com/category/northeast/feed/',
    region: 'pennsylvania',
    lean: 'center',
    windowHours: SPECIALIST_WINDOW_HOURS,
  },
  {
    name: 'PSATS (PA township association)',
    type: 'rss',
    url: 'https://www.psats.org/feed/',
    region: 'pennsylvania',
    lean: 'center',
    windowHours: SPECIALIST_WINDOW_HOURS,
  },
  {
    name: 'AIA Pennsylvania',
    type: 'rss',
    url: 'https://www.aiapa.org/feed',
    region: 'pennsylvania',
    lean: 'center',
    windowHours: SPECIALIST_WINDOW_HOURS,
  },
]

// How far back to look. A little over 24h so nothing falls between two morning runs.
export const WINDOW_HOURS = 26

// Most items kept per source, so one busy feed can't crowd out the rest.
export const MAX_ITEMS_PER_SOURCE = 30
