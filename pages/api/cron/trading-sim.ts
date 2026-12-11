import { cronDispatch } from '../../../lib/cronDispatch'

// News trading sim, weekday mornings after the market opens; schedule in vercel.json.
export default cronDispatch('mcintyremason/news-trading-sim', 'daily-sim.yml')
