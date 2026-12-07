import { Grid2 } from '@mui/material'
import { GetStaticPaths, GetStaticProps } from 'next'
import Briefing from '../../components/Briefing'
import Footer from '../../components/Footer'
import Header from '../../components/Header'
import Layout from '../../components/Layout'
import { listBriefingDates, loadBriefing, neighbouringDates } from '../../lib/briefing/load'
import type { Briefing as BriefingData } from '../../lib/briefing/types'
import styles from './index.module.css'

type BriefingDatePageProps = {
  briefing: BriefingData | null
  archive: string[]
  isLatest: boolean
  previousDate: string | null
  nextDate: string | null
}

// /briefing/YYYY-MM-DD: one page per day, built from data/briefings/*.json
export const getStaticPaths: GetStaticPaths = async () => ({
  paths: listBriefingDates().map((date) => ({ params: { date } })),
  fallback: false,
})

export const getStaticProps: GetStaticProps<BriefingDatePageProps> = async ({ params }) => {
  const date = String(params?.date)
  const dates = listBriefingDates()
  return {
    props: {
      briefing: loadBriefing(date),
      archive: dates.slice(0, 30),
      isLatest: date === dates[0],
      ...neighbouringDates(date, dates),
    },
  }
}

const BriefingDatePage = (props: BriefingDatePageProps) => (
  <Layout title="Briefing · Mason McIntyre" noIndex>
    <Grid2 className={styles['briefing']}>
      <Header />
      <Briefing {...props} />
      <Footer />
    </Grid2>
  </Layout>
)

export default BriefingDatePage
