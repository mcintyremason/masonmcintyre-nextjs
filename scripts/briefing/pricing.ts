// Standard API list prices, USD per million tokens (checked 2026-12-07).
// Cache reads bill at 0.1x input and 5-minute cache writes at 1.25x input.
// Haiku 5.5's rate is for prompts up to 100K tokens; pass 1 normally stays well under that.
// Update these if Anthropic's prices change; they only feed the cost log.
const PRICES: Record<string, { input: number; output: number }> = {
  'claude-haiku-5-5': { input: 0.1, output: 0.5 },
  'claude-sonnet-5-5': { input: 2, output: 10 },
  'claude-sonnet-5': { input: 2, output: 10 },
  'claude-opus-5-5': { input: 4, output: 20 },
}

export const costUsd = (
  model: string,
  usage: { input: number; output: number; cacheRead: number; cacheWrite: number },
) => {
  const p = PRICES[model]
  if (!p) return 0
  const dollars =
    (usage.input * p.input +
      usage.output * p.output +
      usage.cacheRead * p.input * 0.1 +
      usage.cacheWrite * p.input * 1.25) /
    1_000_000
  return Math.round(dollars * 10000) / 10000
}
