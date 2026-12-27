// Shared types for the daily news briefing.
// Used by the generator (scripts/briefing) and the site pages (pages/briefing).

// 'pennsylvania' sources only feed the Pennsylvania section, never the others.
export type Region = 'us' | 'world' | 'mixed' | 'pennsylvania'

export type Lean = 'left' | 'center-left' | 'center' | 'center-right' | 'right' | 'official'

export const PA_CATEGORY = 'Pennsylvania Development, Engineering & Architecture'

export const CATEGORIES = [
  'World',
  'US',
  'Business & Markets',
  'AI',
  'Technology',
  'Environment',
  PA_CATEGORY,
] as const
export type CategoryName = (typeof CATEGORIES)[number]

export type SourceLink = {
  name: string
  url: string
}

// One paragraph of a category summary, with the sources it was written from.
export type SummaryParagraph = {
  text: string
  sources: SourceLink[]
}

// The single daily summary for one category.
export type CategorySummary = {
  id: string // anchor on the page, e.g. "business-markets"
  name: CategoryName
  paragraphs: SummaryParagraph[]
}

export type SourceStat = {
  name: string
  items: number
  ok: boolean
  error?: string
}

export type UsageEntry = {
  pass: string
  model: string
  inputTokens: number
  outputTokens: number
  cacheReadTokens: number
  cacheWriteTokens: number
  costUsd: number
}

export type Briefing = {
  date: string // YYYY-MM-DD in America/New_York
  generatedAt: string // ISO timestamp
  categories: CategorySummary[]
  stats: {
    itemsCollected: number
    storiesFound: number
    sources: SourceStat[]
  }
  usage: UsageEntry[]
  totalCostUsd: number
}

export const categoryId = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-')
