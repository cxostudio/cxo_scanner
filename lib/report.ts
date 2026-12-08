// How the results page turns raw checkpoint results into a report: areas, score, effort,
// and who gets offered a call. Checkpoint metadata comes from Airtable (Priority Level,
// Difficulty Level, Target Performance Metrics) via lib/conversionCheckpoints.

export type ScanResult = {
  ruleId: string
  ruleTitle: string
  passed: boolean
  reason: string
  /** engine v2: 'na' (not relevant, counts as passed) and 'unknown' (couldn't check, left out of the score) */
  status?: 'pass' | 'fail' | 'na' | 'unknown'
  /** Shopify does it by default: counted as passed, shown as one grouped line */
  coveredByShopify?: boolean
  /** paid report: the two judges disagreed. status is 'unknown' (out of the score); shown as "Worth checking" */
  check?: boolean
  first?: { answer: 'pass' | 'fail'; reason: string }
  second?: { answer: 'pass' | 'fail' | 'na' | 'unknown'; reason: string }
  /** shown in the free scan (Airtable "Free scan"); the others are counted and locked */
  freeScan?: boolean
  checkpoint?: {
    requiredActions: string
    justificationsBenefits: string
    examples: Array<{ url: string; filename: string; thumbnailUrl: string }>
    priority?: string
    difficulty?: string
    metrics?: string[]
    area?: string
  }
}

export type Lever = 'addtocart' | 'conversion' | 'order' | 'experience'

/** The four areas a product page is scored on, named after the number each one moves. */
export const LEVERS: { id: Lever; label: string; short: string; moves: string }[] = [
  { id: 'addtocart', label: 'Add to cart', short: 'Add to cart', moves: 'add-to-cart rate' },
  { id: 'conversion', label: 'Trust and conversion', short: 'Trust', moves: 'conversion rate' },
  { id: 'order', label: 'Order value', short: 'Order value', moves: 'average order value' },
  { id: 'experience', label: 'Navigation and experience', short: 'Navigation', moves: 'pages per session' },
]

const METRIC_TO_LEVER: Record<string, Lever> = {
  'Add-to-Cart Rate': 'addtocart',
  'Conversion Rate (CVR)': 'conversion',
  'Checkout Completion Rate': 'conversion',
  CTR: 'conversion',
  'Form Submission Rate': 'conversion',
  'Average Order Value (AOV)': 'order',
  'Page Views Per Session': 'experience',
  'Accessibility Score': 'experience',
  'Page Load Speed': 'experience',
  'Mobile Usability Score': 'experience',
  'SEO Rankings': 'experience',
}

/** A checkpoint's area: its first target metric that maps to one (AOV wins, it is the rarest lever). */
export function lever(r: ScanResult): Lever {
  const metrics = r.checkpoint?.metrics ?? []
  if (metrics.includes('Average Order Value (AOV)')) return 'order'
  for (const m of metrics) if (METRIC_TO_LEVER[m]) return METRIC_TO_LEVER[m]
  return 'addtocart'
}

/** Too many checks came back "couldn't check" (a model or capture failure): a score built on the
 *  few that ran would be inflated, so none is shown and Louis is alerted. */
export function lowCoverage(results: { status?: string }[]): boolean {
  const unknown = results.filter((r) => r.status === 'unknown').length
  return results.length >= 10 && unknown / results.length > 0.2
}

/** 0-100, high-priority checks count double. "Not relevant" and "couldn't check" are left out: they were
 *  never a pass, and counting them as one inflated the score (allbirds 91, skims 100 on 8 checks). */
export function scoreOf(results: ScanResult[]): number {
  let got = 0
  let max = 0
  for (const r of results) {
    const st = (r as ScanResult & { status?: string }).status
    if (st === 'na' || st === 'unknown') continue
    const w = r.checkpoint?.priority === 'High' ? 2 : 1
    max += w
    if (r.passed) got += w
  }
  return max ? Math.round((got / max) * 100) : 0
}

export function effortLabel(r: ScanResult): string {
  switch (r.checkpoint?.difficulty) {
    case 'Easy':
      return 'Easy fix'
    case 'Moderate':
      return 'Some work'
    case 'Difficult':
      return 'Bigger project'
    default:
      return 'To fix'
  }
}

/**
 * Who is offered a CRO Audit call. Under €10k a month, a 10% conversion lift is worth
 * well under €1,000 a month, so the €2,490 audit would not pay for itself: those stores
 * get the checklist instead. Unknown revenue (a direct link) keeps the call.
 */
export const LOW_REVENUE = 'Under €10,000 / month'
/** Stores that can book a call: €50k/month and up (Le Charbon, Nov 2026). Below, the full report only.
 *  Band labels must match lib/estimate.ts and the /start options on cxo.studio. */
export const CALL_BANDS = ['€50,000–€100,000 / month', 'Over €100,000 / month']
export const isQualified = (revenueBand: string) => CALL_BANDS.includes(revenueBand)

/** The score scale, the same everywhere (results page, full report, emails): green, orange, red. */
export const SCORE_SCALE = '80 and up: good. 50 to 79: room to grow. Under 50: leaking sales.'
export type ScoreTone = 'good' | 'mid' | 'weak'
export const toneOf = (score: number): ScoreTone => (score >= 80 ? 'good' : score >= 50 ? 'mid' : 'weak')
export const TONE: Record<ScoreTone, { fg: string; bg: string; word: string }> = {
  good: { fg: 'var(--result-pass-fg)', bg: 'var(--result-pass-bg)', word: 'Good' },
  mid: { fg: 'var(--status-finding-fg)', bg: 'var(--status-finding-bg)', word: 'Room to grow' },
  weak: { fg: 'var(--result-fail-fg)', bg: 'var(--result-fail-bg)', word: 'Leaking sales' },
}
