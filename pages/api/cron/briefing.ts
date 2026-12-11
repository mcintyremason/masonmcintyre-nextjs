import { cronDispatch } from '../../../lib/cronDispatch'

// Daily news briefing; schedule in vercel.json.
export default cronDispatch('mcintyremason/masonmcintyre-nextjs', 'daily-briefing.yml')
