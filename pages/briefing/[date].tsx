import { GetStaticPaths, GetStaticProps } from 'next'
import BriefingPage, { BriefingPageProps } from '../../components/Briefing'
import { listBriefingDates, loadBriefing } from '../../lib/briefing/load'

// /briefing/YYYY-MM-DD: one page per day, built from data/briefings/*.json
export const getStaticPaths: GetStaticPaths = async () => ({
  paths: listBriefingDates().map((date) => ({ params: { date } })),
  fallback: false,
})

export const getStaticProps: GetStaticProps<BriefingPageProps> = async ({ params }) => {
  const date = String(params?.date)
  const dates = listBriefingDates()
  return {
    props: {
      briefing: loadBriefing(date),
      archive: dates.slice(0, 30),
      isLatest: date === dates[0],
    },
  }
}

export default BriefingPage
