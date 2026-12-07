import { Grid2 } from '@mui/material'
import { GetStaticProps } from 'next'
import Briefing from '../../components/Briefing'
import Footer from '../../components/Footer'
import Header from '../../components/Header'
import Layout from '../../components/Layout'
import { listBriefingDates, loadBriefing } from '../../lib/briefing/load'
import type { Briefing as BriefingData } from '../../lib/briefing/types'
import styles from './index.module.css'

type BriefingPageProps = {
  briefing: BriefingData | null
  archive: string[]
}

// /briefing always shows the most recent day.
export const getStaticProps: GetStaticProps<BriefingPageProps> = async () => {
  const dates = listBriefingDates()
  return {
    props: {
      briefing: dates.length ? loadBriefing(dates[0]) : null,
      archive: dates.slice(0, 30),
    },
  }
}

const BriefingPage = ({ briefing, archive }: BriefingPageProps) => (
  <Layout title="Briefing · Mason McIntyre" noIndex>
    <Grid2 className={styles['briefing']}>
      <Header />
      <Briefing briefing={briefing} archive={archive} isLatest />
      <Footer />
    </Grid2>
  </Layout>
)

export default BriefingPage
