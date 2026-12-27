import Anthropic from '@anthropic-ai/sdk'
import { betaZodOutputFormat } from '@anthropic-ai/sdk/helpers/beta/zod'
import { z } from 'zod'
import {
  CATEGORIES,
  CategorySummary,
  categoryId,
  PA_CATEGORY,
  UsageEntry,
} from '../../lib/briefing/types'
import type { Item } from './collect'
import { costUsd } from './pricing'

// Pass 1 reads everything, so it uses the cheapest model.
// Pass 2 reads only the shortlisted stories and writes one summary per category.
const TRIAGE_MODEL = 'claude-haiku-5-5'
const WRITER_MODEL = 'claude-sonnet-5-5'

// How many of the day's top stories per category the summary is written from.
// AI gets more, so big policy stories don't crowd out new models and new uses.
const STORIES_PER_CATEGORY = 10
const AI_STORIES = 16

// Stories in 'Other' (sports, entertainment, lifestyle…) are dropped.
const TOPICS = [...CATEGORIES, 'Other'] as const

// Created on first use, so a dry run (collect only) needs no API key.
let client: Anthropic

// ---------- Pass 1: group items into stories, categorize and rank them ----------

const TriageSchema = z.object({
  stories: z.array(
    z.object({
      title: z.string(),
      topic: z.enum(TOPICS),
      importance: z.number().int(),
      itemIds: z.array(z.string()),
    }),
  ),
})

const TRIAGE_SYSTEM = `You sort a day's raw news feed into distinct stories for a morning briefing.

Each input line is one item: id | source | source region | published | headline — snippet.

Do this:
1. Group items that report the same event or development into one story. A story may have one item or many.
2. Give each story a short neutral title and one topic. When a story fits more than one, use the first that fits in this order:
   - "${PA_CATEGORY}": land development, engineering and architecture in Pennsylvania. Covers building and redevelopment projects (housing, commercial, industrial, warehouses, data centers); zoning, land use, subdivision and planning decisions; permits and stormwater or environmental approvals for projects; roads, bridges, transit, water and other infrastructure projects; civil, structural and environmental engineering; architecture, building design and historic preservation; and state or local laws, codes and funding that affect any of these. The story must be about a place, project or rule in Pennsylvania. Home listings, store openings and closings without construction, crime, traffic, weather and events do not belong here.
   - "AI": stories mainly about artificial intelligence: new AI models and their features; AI politics and policy (laws, regulation, elections, court cases, government use, safety, export controls on AI chips); and new uses of AI in people's lives (health, work, school, home, transport, science, public services). A story that only mentions AI, or is only about an AI company's finances, belongs under another topic.
   - "Technology": the rest of the tech industry and its products, software, the internet, social media, cybersecurity, telecoms, semiconductors, spaceflight, and laws, court cases and regulation about technology.
   - "Environment": climate change, emissions, energy and climate policy, pollution, wildlife and conservation, environmental science findings, and extreme weather when the story is about its environmental causes or effects.
   - "Business & Markets": economy, markets, companies, trade, jobs, inflation, interest rates.
   - "US": other news mainly about the United States (politics, government, courts, national events, including disasters and their human toll).
   - "World": other news mainly about countries outside the US, including US foreign policy abroad.
   - "Other": opinion, editorials, commentary and analysis pieces (even on serious topics), plus sports, entertainment, celebrity, lifestyle, health tips, science features outside AI and the environment, product reviews and buying guides, recipes and puzzles.
3. Score importance from 1 to 10:
   - 9-10: major consequences for many people, nationally or globally (wars, elections, major laws, disasters, market shocks).
   - 6-8: significant policy, diplomatic, economic or security developments.
   - 3-5: notable but limited impact.
   - 1-2: minor, routine, or soft news.
   For AI stories, a new model or major feature from a leading AI company, or a new use of AI that reaches many people, is 6-8; small feature updates and company promotion are 1-3.
   For "${PA_CATEGORY}", score by importance within Pennsylvania: 8-10 for statewide laws, codes or funding and the largest projects; 5-7 for major projects and decisions in a city or county; 2-4 for a single ordinary building or a routine permit.
   More independent sources covering it is evidence of importance. Government or company press releases alone are not.

Items with source region "pennsylvania" are there only for the "${PA_CATEGORY}" topic. When such a story is about anything else, give it the topic "Other", unless it reports the same event as items from other regions.

Every item id should appear in exactly one story. Use only the ids given.`

const triageLine = (i: Item) =>
  [
    i.id,
    i.source,
    i.region,
    i.publishedAt?.slice(0, 16) || '?',
    `${i.title} — ${i.summary.slice(0, 200)}`,
  ].join(' | ')

// ---------- Pass 2: write one summary per category ----------

const WriterSchema = z.object({
  categories: z.array(
    z.object({
      name: z.enum(CATEGORIES),
      paragraphs: z.array(
        z.object({
          text: z.string(),
          sourceItemIds: z.array(z.string()),
        }),
      ),
    }),
  ),
})

const WRITER_SYSTEM = `You write a morning news briefing for one reader who wants to know what actually happened each day: facts only, no opinion, no spin. The briefing is exactly one summary for each of seven categories: ${CATEGORIES.join('; ')}.

You receive, for each category, its most important stories of the last day, most important first. Under each story are the source items reporting it: id, outlet, headline and snippet.

For each category, write a single summary of the day:
- 3 to 5 short paragraphs, most important development first. Each paragraph is 2-4 sentences and covers one development, or a few closely related ones.
- The opening sentence of the first paragraph states the single most important thing to know in that category today.
- For AI, cover each of these that has a worthwhile story, in separate paragraphs: new models and what they can do; politics and policy around AI; new uses of AI in people's lives. Name the specific features or uses.
- For ${PA_CATEGORY}, the reader works from local detail: name the municipality or county, the developer, designer or agency, the size or cost, and the stage (proposed, approved, permitted, under construction, complete) when the items give them. These stories may be up to a week old, so say when something happened if the items give a date. Local news is thin on some days: write 1 to 5 paragraphs, and do not pad.
- Leave out stories that add little; it is fine not to mention every story.
- For each paragraph, list in sourceItemIds the ids of the items you drew on.

Facts, not opinion:
- Report only verifiable events: what happened, who did it, when, where, and figures. Leave out commentary, analysis, predictions and opinion pieces entirely.
- No loaded or emotive words, no characterizations ("controversial", "sweeping", "slammed", "historic"), and no judgments of whether something is good or bad. Use the same plain wording whoever is involved.
- Claims are not facts. When a government, company, party, official or group asserts something, including how well its own product performs, attribute it ("the White House said", "Russia's defense ministry claimed") and do not present it as established.
- Prefer facts that several independent sources agree on. If only one source reports something, attribute it to that source. When sources disagree on a fact, state the disagreement plainly without taking a side.
- Do not weigh a source as more or less credible because of who it is; weigh the facts by how well they are corroborated.
- Use only facts stated in the source items. Do not add background from your own knowledge, and never guess at numbers, names or outcomes.
- Write about each category only from its own stories. Skip a category only if it has no stories.`

// ---------- helpers ----------

const usageEntry = (
  pass: string,
  msg: { model: string; usage: Anthropic.Beta.BetaUsage },
): UsageEntry => {
  const u = {
    input: msg.usage.input_tokens || 0,
    output: msg.usage.output_tokens || 0,
    cacheRead: msg.usage.cache_read_input_tokens || 0,
    cacheWrite: msg.usage.cache_creation_input_tokens || 0,
  }
  return {
    pass,
    model: msg.model,
    inputTokens: u.input,
    outputTokens: u.output,
    cacheReadTokens: u.cacheRead,
    cacheWriteTokens: u.cacheWrite,
    costUsd: costUsd(msg.model, u),
  }
}

const ensureComplete = (pass: string, msg: { stop_reason: string | null; stop_details?: any }) => {
  if (msg.stop_reason === 'refusal') {
    throw new Error(`${pass}: the model declined (${JSON.stringify(msg.stop_details)})`)
  }
  if (msg.stop_reason === 'max_tokens') {
    throw new Error(`${pass}: output was cut off at max_tokens`)
  }
}

// Streams a request with a JSON-schema output format, then parses the result only after
// checking the model finished. (Streaming allows a large max_tokens without HTTP timeouts.)
const runStructured = async <T>(
  pass: string,
  usage: UsageEntry[],
  schema: z.ZodType<T>,
  params: Omit<Anthropic.Beta.MessageCreateParamsStreaming, 'stream'>,
): Promise<T> => {
  const format = betaZodOutputFormat(schema)
  const msg = await client.beta.messages
    .stream({
      ...params,
      output_config: {
        ...params.output_config,
        format: { type: format.type, schema: format.schema },
      },
    })
    .finalMessage()
  const entry = usageEntry(pass, msg)
  usage.push(entry)
  console.log(
    `  ${pass}: ${msg.model} in=${entry.inputTokens} out=${entry.outputTokens} ` +
      `$${entry.costUsd} (stop: ${msg.stop_reason})`,
  )
  ensureComplete(pass, msg)
  const text = msg.content
    .map((b) => (b.type === 'text' ? b.text : ''))
    .join('')
    .trim()
  try {
    return format.parse(text)
  } catch (err) {
    throw new Error(`${pass}: response did not match the schema (${(err as Error).message})`)
  }
}

// ---------- main ----------

export const analyze = async (items: Item[]) => {
  client ??= new Anthropic()
  const usage: UsageEntry[] = []
  const byId = new Map(items.map((i) => [i.id, i]))

  // Pass 1: sorting and ranking is simple, so thinking is off to save tokens.
  const triage = await runStructured('triage', usage, TriageSchema, {
    model: TRIAGE_MODEL,
    max_tokens: 64000,
    thinking: { type: 'disabled' },
    output_config: { effort: 'low' },
    system: TRIAGE_SYSTEM,
    messages: [{ role: 'user', content: items.map(triageLine).join('\n') }],
  })

  const stories = triage.stories
    .map((s) => ({
      ...s,
      // Pennsylvania sources look back further, so they may only feed their own section.
      itemIds: s.itemIds.filter(
        (id) =>
          byId.has(id) && (s.topic === PA_CATEGORY || byId.get(id)!.region !== 'pennsylvania'),
      ),
    }))
    .filter((s) => s.itemIds.length > 0 && s.topic !== 'Other')
    .sort((a, b) => b.importance - a.importance || b.itemIds.length - a.itemIds.length)

  // Shortlist the top stories in each category.
  const shortlist = CATEGORIES.map((name) => ({
    name,
    stories: stories
      .filter((s) => s.topic === name)
      .slice(0, name === 'AI' ? AI_STORIES : STORIES_PER_CATEGORY),
  }))

  const writerInput = shortlist
    .map(({ name, stories: catStories }) => {
      const body = catStories
        .map((s, i) => {
          const lines = s.itemIds.map((id) => {
            const it = byId.get(id)!
            return `  ${id} | ${it.source} | ${it.title} — ${it.summary}`
          })
          return `Story ${i + 1} (importance ${s.importance}): ${s.title}\n${lines.join('\n')}`
        })
        .join('\n\n')
      return `## ${name}\n\n${body || '(no stories today)'}`
    })
    .join('\n\n')

  // Pass 2
  const writer = await runStructured('writer', usage, WriterSchema, {
    model: WRITER_MODEL,
    max_tokens: 64000,
    betas: ['server-side-fallback-2026-07-01'],
    fallbacks: 'default',
    output_config: { effort: 'medium' },
    system: WRITER_SYSTEM,
    messages: [{ role: 'user', content: writerInput }],
  })

  // Turn the model's item ids into real links (so links can never be made up),
  // keeping only ids that belong to that category's stories.
  const categories: CategorySummary[] = CATEGORIES.map((name) => {
    const allowed = new Set(
      shortlist.find((c) => c.name === name)!.stories.flatMap((s) => s.itemIds),
    )
    const written = writer.categories.find((c) => c.name === name)
    const paragraphs = (written?.paragraphs || [])
      .filter((p) => p.text.trim())
      .map((p) => {
        // One link per outlet: its first article on this development.
        const seenOutlets = new Set<string>()
        const sources = p.sourceItemIds
          .filter((id) => allowed.has(id))
          .map((id) => byId.get(id)!)
          .filter((it) => !seenOutlets.has(it.source) && seenOutlets.add(it.source))
          .map((it) => ({ name: it.source, url: it.url }))
        return { text: p.text.trim(), sources }
      })
    return { id: categoryId(name), name, paragraphs }
  }).filter((c) => c.paragraphs.length > 0)

  return { categories, storiesFound: stories.length, usage }
}
