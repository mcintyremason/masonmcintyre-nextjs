// Builds today's briefing: collect → Claude pass 1 (triage) → Claude pass 2 (write) → JSON file.
//
//   yarn briefing:generate            full run (needs ANTHROPIC_API_KEY)
//   yarn briefing:generate --dry-run  collect only, prints source stats, no API calls
//
// Optional: GUARDIAN_API_KEY (full Guardian articles instead of its Bluesky posts).

import fs from 'fs'
import path from 'path'
import { BRIEFINGS_DIR, todayInNewYork } from '../../lib/briefing/paths'
import type { Briefing } from '../../lib/briefing/types'
import { analyze } from './analyze'
import { collect } from './collect'

const main = async () => {
  const dryRun = process.argv.includes('--dry-run')
  const now = new Date()
  const date = todayInNewYork(now)

  console.log(`Collecting news for ${date}…`)
  const { items, stats } = await collect(now)
  for (const s of stats) {
    console.log(`  ${s.ok ? '✓' : '✗'} ${s.name.padEnd(34)} ${s.ok ? s.items : s.error}`)
  }
  console.log(
    `${items.length} items from ${stats.filter((s) => s.ok).length}/${stats.length} sources`,
  )

  if (dryRun) return
  if (items.length < 20)
    throw new Error(`Only ${items.length} items collected; not writing a briefing`)

  console.log('Running Claude passes…')
  const result = await analyze(items)

  const totalCostUsd =
    Math.round(result.usage.reduce((sum, u) => sum + u.costUsd, 0) * 10000) / 10000
  const briefing: Briefing = {
    date,
    generatedAt: now.toISOString(),
    categories: result.categories,
    stats: { itemsCollected: items.length, storiesFound: result.storiesFound, sources: stats },
    usage: result.usage,
    totalCostUsd,
  }

  fs.mkdirSync(BRIEFINGS_DIR, { recursive: true })
  const file = path.join(BRIEFINGS_DIR, `${date}.json`)
  fs.writeFileSync(file, JSON.stringify(briefing, null, 2) + '\n')

  // Running cost log: one row per Claude call.
  const csv = path.join(BRIEFINGS_DIR, 'usage.csv')
  if (!fs.existsSync(csv)) {
    fs.writeFileSync(
      csv,
      'date,pass,model,input_tokens,output_tokens,cache_read_tokens,cache_write_tokens,cost_usd\n',
    )
  }
  fs.appendFileSync(
    csv,
    result.usage
      .map((u) =>
        [
          date,
          u.pass,
          u.model,
          u.inputTokens,
          u.outputTokens,
          u.cacheReadTokens,
          u.cacheWriteTokens,
          u.costUsd,
        ].join(','),
      )
      .join('\n') + '\n',
  )

  for (const u of result.usage) {
    console.log(`  ${u.pass}: ${u.model} in=${u.inputTokens} out=${u.outputTokens} $${u.costUsd}`)
  }
  console.log(
    `Wrote ${file} (${result.categories.map((c) => c.name).join(', ')}; total $${totalCostUsd})`,
  )
}

// Exit explicitly: the feed parser can leave idle sockets open that would keep Node running.
main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err)
    process.exit(1)
  })
