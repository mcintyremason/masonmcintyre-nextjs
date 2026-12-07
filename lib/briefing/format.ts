// Date formatting for briefing pages. Dates are YYYY-MM-DD calendar days.

const asUtcNoon = (date: string) => new Date(`${date}T12:00:00Z`)

// "Monday, December 7, 2026"
export const longDate = (date: string) =>
  asUtcNoon(date).toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  })

// "Mon, Dec 7"
export const shortDate = (date: string) =>
  asUtcNoon(date).toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  })

// "December 2026"
export const monthLabel = (date: string) =>
  asUtcNoon(date).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  })
