import path from 'path'

// Daily briefing JSON files live here, one per day: data/briefings/YYYY-MM-DD.json
export const BRIEFINGS_DIR = path.join(process.cwd(), 'data', 'briefings')

// The briefing's date is the calendar day in US Eastern time.
export const todayInNewYork = (now = new Date()) =>
  new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/New_York',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now)
