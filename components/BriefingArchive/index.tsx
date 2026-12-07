import { Button, Card, CardContent, Grid2, Link, Typography } from '@mui/material'
import React from 'react'
import { monthLabel, shortDate } from '../../lib/briefing/format'
import styles from './briefingArchive.module.css'

type BriefingArchiveProps = {
  dates: string[] // newest first
}

// Groups dates (newest first) into months, keeping that order.
const byMonth = (dates: string[]) => {
  const months: { month: string; dates: string[] }[] = []
  for (const date of dates) {
    const month = date.slice(0, 7)
    const last = months[months.length - 1]
    if (last && last.month === month) last.dates.push(date)
    else months.push({ month, dates: [date] })
  }
  return months
}

const BriefingArchive: React.FC<BriefingArchiveProps> = ({ dates }: BriefingArchiveProps) => (
  <Grid2 className={styles['archive-page']}>
    <Grid2 container direction="column" spacing={3} className={styles['archive-container']}>
      <Grid2 container direction="column" spacing={1} className={styles['masthead']}>
        <Typography variant="h6" className={styles['eyebrow']}>
          Briefing archive
        </Typography>
        <Typography variant="h2">All briefings</Typography>
        <Typography>
          {dates.length} {dates.length === 1 ? 'day' : 'days'}, newest first.{' '}
          <Link href="/briefing">Go to today's briefing</Link>
        </Typography>
      </Grid2>

      {dates.length === 0 && <Typography>No briefings yet.</Typography>}

      {byMonth(dates).map(({ month, dates: monthDates }) => (
        <Card key={month} component="section" variant="outlined" className={styles['card']}>
          <Grid2 container justifyContent="space-between" className={styles['card-header']}>
            <Typography variant="h3" className={styles['card-title']}>
              {monthLabel(monthDates[0])}
            </Typography>
            <Typography className={styles['card-count']}>{monthDates.length}</Typography>
          </Grid2>
          <CardContent className={styles['card-content']}>
            <Grid2 container spacing={1}>
              {monthDates.map((d) => (
                <Grid2 key={d} size={{ xs: 6, sm: 4, md: 3 }}>
                  <Button
                    fullWidth
                    variant="outlined"
                    size="small"
                    href={`/briefing/${d}`}
                    className={styles['day']}
                  >
                    {shortDate(d)}
                  </Button>
                </Grid2>
              ))}
            </Grid2>
          </CardContent>
        </Card>
      ))}
    </Grid2>
  </Grid2>
)

export default BriefingArchive
