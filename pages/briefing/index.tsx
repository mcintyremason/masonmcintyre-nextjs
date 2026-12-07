import { GetStaticProps } from 'next'
import BriefingPage, { BriefingPageProps } from '../../components/Briefing'
import { listBriefingDates, loadBriefing } from '../../lib/briefing/load'

// /briefing always shows the most recent day.
export const getStaticProps: GetStaticProps<BriefingPageProps> = async () => {
  const dates = listBriefingDates()
  return {
    props: {
      briefing: dates.length ? loadBriefing(dates[0]) : null,
      archive: dates.slice(0, 30),
      isLatest: true,
    },
  }
}

export default BriefingPage
