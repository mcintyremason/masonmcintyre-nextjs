// Reads briefing files at build time. Only import this from getStaticProps / getStaticPaths.
import fs from 'fs'
import path from 'path'
import { BRIEFINGS_DIR } from './paths'
import type { Briefing } from './types'

const DATE_FILE = /^\d{4}-\d{2}-\d{2}\.json$/

// All briefing dates, newest first.
export const listBriefingDates = (): string[] => {
  if (!fs.existsSync(BRIEFINGS_DIR)) return []
  return fs
    .readdirSync(BRIEFINGS_DIR)
    .filter((f) => DATE_FILE.test(f))
    .map((f) => f.replace('.json', ''))
    .sort()
    .reverse()
}

export const loadBriefing = (date: string): Briefing | null => {
  const file = path.join(BRIEFINGS_DIR, `${date}.json`)
  if (!fs.existsSync(file)) return null
  return JSON.parse(fs.readFileSync(file, 'utf8'))
}
