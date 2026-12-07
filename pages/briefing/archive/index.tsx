import { Grid2 } from '@mui/material'
import { GetStaticProps } from 'next'
import BriefingArchive from '../../../components/BriefingArchive'
import Footer from '../../../components/Footer'
import Header from '../../../components/Header'
import Layout from '../../../components/Layout'
import { listBriefingDates } from '../../../lib/briefing/load'
import styles from './index.module.css'

type BriefingArchivePageProps = {
  dates: string[]
}

// /briefing/archive: every briefing ever generated, grouped by month.
export const getStaticProps: GetStaticProps<BriefingArchivePageProps> = async () => ({
  props: { dates: listBriefingDates() },
})

const BriefingArchivePage = ({ dates }: BriefingArchivePageProps) => (
  <Layout title="Briefing archive · Mason McIntyre" noIndex>
    <Grid2 className={styles['briefing-archive']}>
      <Header />
      <BriefingArchive dates={dates} />
      <Footer />
    </Grid2>
  </Layout>
)

export default BriefingArchivePage
