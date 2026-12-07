import { Grid2 } from '@mui/material'
import { GetStaticProps } from 'next'
import Briefing from '../../components/Briefing'
import Footer from '../../components/Footer'
import Header from '../../components/Header'
import Layout from '../../components/Layout'
import { listBriefingDates, loadBriefing, neighbouringDates } from '../../lib/briefing/load'
import type { Briefing as BriefingData } from '../../lib/briefing/types'
import styles from './index.module.css'

type BriefingPageProps = {
  briefing: BriefingData | null
  archive: string[]
  previousDate: string | null
}

// /briefing always shows the most recent day.
export const getStaticProps: GetStaticProps<BriefingPageProps> = async () => {
  const dates = listBriefingDates()
  return {
    props: {
      briefing: dates.length ? loadBriefing(dates[0]) : null,
      archive: dates.slice(0, 30),
      previousDate: dates.length ? neighbouringDates(dates[0], dates).previousDate : null,
    },
  }
}

const BriefingPage = ({ briefing, archive, previousDate }: BriefingPageProps) => (
  <Layout title="Briefing · Mason McIntyre" noIndex>
    <Grid2 className={styles['briefing']}>
      <Header />
      <Briefing
        briefing={briefing}
        archive={archive}
        isLatest
        previousDate={previousDate}
        nextDate={null}
      />
      <Footer />
    </Grid2>
  </Layout>
)

export default BriefingPage
