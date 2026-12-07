import { Grid2, Link, Typography } from '@mui/material'
import Head from 'next/head'
import React from 'react'
import type { Briefing, SummaryParagraph } from '../../lib/briefing/types'
import Footer from '../Footer'
import Header from '../Header'
import Layout from '../Layout'
import styles from './briefing.module.css'

export type BriefingPageProps = {
  briefing: Briefing | null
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

const Paragraph = ({ paragraph }: { paragraph: SummaryParagraph }) => (
  <div className={styles['paragraph']}>
    <p className={styles['text']}>{paragraph.text}</p>
    {paragraph.sources.length > 0 && (
      <p className={styles['sources']}>
        {paragraph.sources.map((s, i) => (
          <React.Fragment key={s.url}>
            {i > 0 && ' · '}
            <a href={s.url} target="_blank" rel="noopener noreferrer">
              {s.name}
            </a>
          </React.Fragment>
        ))}
      </p>
    )}
  </div>
)

const BriefingPage = ({ briefing, archive, isLatest }: BriefingPageProps) => (
  <Layout title={briefing ? `Briefing · ${longDate(briefing.date)}` : 'Briefing'}>
    <Head>
      {/* Personal page: keep it out of search engines. */}
      <meta name="robots" content="noindex, nofollow" />
    </Head>
    <Grid2 className={styles['page']}>
      <Header />
      <main className={styles['briefing']}>
        {!briefing ? (
          <Typography className={styles['empty']}>No briefing yet. The first one arrives tomorrow morning.</Typography>
        ) : (
          <>
            <header className={styles['masthead']}>
              <p className={styles['eyebrow']}>{isLatest ? "Today's briefing" : 'Briefing archive'}</p>
              <h1 className={styles['date']}>{longDate(briefing.date)}</h1>
              <nav className={styles['toc']} aria-label="Sections">
                {briefing.categories.map((c) => (
                  <a key={c.id} href={`#${c.id}`}>
                    {c.name}
                  </a>
                ))}
              </nav>
            </header>

            {briefing.categories.map((category) => (
              <section key={category.id} id={category.id} className={styles['category']}>
                <h2 className={styles['section-title']}>{category.name}</h2>
                {category.paragraphs.map((p, i) => (
                  <Paragraph key={i} paragraph={p} />
                ))}
              </section>
            ))}

            <footer className={styles['meta']}>
              <p>
                Summarized by Claude from {briefing.stats.itemsCollected} items across{' '}
                {briefing.stats.sources.filter((s) => s.ok).length} sources. Summaries can contain
                mistakes; follow the source links to check.
              </p>
            </footer>
          </>
        )}

        {archive.length > 1 && (
          <nav className={styles['archive']} aria-label="Past briefings">
            <h2 className={styles['section-title']}>Past briefings</h2>
            <ul>
              {archive.map((d) => (
                <li key={d}>
                  <Link href={`/briefing/${d}`}>{longDate(d)}</Link>
                </li>
              ))}
            </ul>
          </nav>
        )}
      </main>
      <Footer />
    </Grid2>
  </Layout>
)

export default BriefingPage
