import ChevronRightIcon from '@mui/icons-material/ChevronRight'
import ExpandMoreIcon from '@mui/icons-material/ExpandMore'
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Grid2,
  Link,
  List,
  ListItemButton,
  ListItemText,
  Typography,
} from '@mui/material'
import React from 'react'
import { longDate, monthLabel } from '../../lib/briefing/format'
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

      {byMonth(dates).map(({ month, dates: monthDates }, i) => (
        <Accordion
          key={month}
          defaultExpanded={i === 0}
          disableGutters
          variant="outlined"
          className={styles['month']}
        >
          <AccordionSummary
            expandIcon={<ExpandMoreIcon className={styles['expand-icon']} />}
            className={styles['month-header']}
          >
            <Grid2 container justifyContent="space-between" alignItems="center" size="grow">
              <Typography variant="h3" className={styles['month-title']}>
                {monthLabel(monthDates[0])}
              </Typography>
              <Typography className={styles['month-count']}>
                {monthDates.length} {monthDates.length === 1 ? 'briefing' : 'briefings'}
              </Typography>
            </Grid2>
          </AccordionSummary>
          <AccordionDetails className={styles['month-days']}>
            <List disablePadding>
              {monthDates.map((d, j) => (
                <ListItemButton
                  key={d}
                  component="a"
                  href={`/briefing/${d}`}
                  divider={j < monthDates.length - 1}
                  className={styles['day']}
                >
                  <ListItemText primary={longDate(d)} className={styles['day-text']} />
                  <ChevronRightIcon className={styles['day-icon']} />
                </ListItemButton>
              ))}
            </List>
          </AccordionDetails>
        </Accordion>
      ))}
    </Grid2>
  </Grid2>
)

export default BriefingArchive
