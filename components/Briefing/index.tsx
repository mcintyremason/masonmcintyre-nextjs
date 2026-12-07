import { Grid2, Link, Typography } from '@mui/material'
import React from 'react'
import type { Briefing as BriefingData, SummaryParagraph } from '../../lib/briefing/types'
import styles from './briefing.module.css'

type BriefingProps = {
  briefing: BriefingData | null
  archive: string[]
  isLatest: boolean
}

const longDate = (date: string) =>
  new Date(`${date}T12:00:00Z`).toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  })

type ParagraphProps = {
  paragraph: SummaryParagraph
}

const Paragraph: React.FC<ParagraphProps> = ({ paragraph }: ParagraphProps) => (
  <Grid2 container direction="column" spacing={0.5} className={styles['paragraph']}>
    <Typography className={styles['text']}>{paragraph.text}</Typography>
    {paragraph.sources.length > 0 && (
      <Typography variant="caption" className={styles['sources']}>
        {paragraph.sources.map((s, i) => (
          <React.Fragment key={s.url}>
            {i > 0 && ' · '}
            <Link href={s.url} target="_blank" rel="noopener noreferrer">
              {s.name}
            </Link>
          </React.Fragment>
        ))}
      </Typography>
    )}
  </Grid2>
)

const Briefing: React.FC<BriefingProps> = ({ briefing, archive, isLatest }: BriefingProps) => (
  <Grid2 container direction="column" className={styles['briefing-container']}>
    {!briefing ? (
      <Typography className={styles['empty']}>
        No briefing yet. The first one arrives tomorrow morning.
      </Typography>
    ) : (
      <>
        <Grid2 container direction="column" spacing={1} className={styles['masthead']}>
          <Typography variant="h6" className={styles['eyebrow']}>
            {isLatest ? "Today's briefing" : 'Briefing archive'}
          </Typography>
          <Typography variant="h2" className={styles['date']}>
            {longDate(briefing.date)}
          </Typography>
          <Grid2 container spacing={2} component="nav" aria-label="Sections">
            {briefing.categories.map((c) => (
              <Link key={c.id} href={`#${c.id}`}>
                {c.name}
              </Link>
            ))}
          </Grid2>
        </Grid2>

        {briefing.categories.map((category) => (
          <Grid2
            key={category.id}
            id={category.id}
            container
            direction="column"
            component="section"
            className={styles['category']}
          >
            <Typography variant="h3" className={styles['category-title']}>
              {category.name}
            </Typography>
            {category.paragraphs.map((p, i) => (
              <Paragraph key={i} paragraph={p} />
            ))}
          </Grid2>
        ))}

        <Typography variant="caption" className={styles['meta']}>
          Summarized by Claude from {briefing.stats.itemsCollected} items across{' '}
          {briefing.stats.sources.filter((s) => s.ok).length} sources. Summaries can contain
          mistakes; follow the source links to check.
        </Typography>
      </>
    )}

    {archive.length > 1 && (
      <Grid2
        container
        direction="column"
        component="nav"
        aria-label="Past briefings"
        className={styles['archive']}
      >
        <Typography variant="h3" className={styles['category-title']}>
          Past briefings
        </Typography>
        <Grid2 container>
          {archive.map((d) => (
            <Grid2 key={d} size={{ xs: 12, sm: 6 }} className={styles['archive-item']}>
              <Link href={`/briefing/${d}`}>{longDate(d)}</Link>
            </Grid2>
          ))}
        </Grid2>
      </Grid2>
    )}
  </Grid2>
)

export default Briefing
