import { useMemo } from 'react'
import { useApp } from './store'
import { ITEMS } from '../fixtures/sample'
import { academicCompletion, coverage, evidenceCoverage, factRetention, fcpDistribution, proficiency, remainingMinutes, submissionRate } from '../domain/metrics'

/** Learning metrics read only `learning`; academic metrics read only `tasks`. They never mix. */
export function useMetrics() {
  const { state } = useApp()
  return useMemo(() => ({
    cover: coverage(ITEMS, state.learning),
    evid: evidenceCoverage(ITEMS, state.learning),
    facts: factRetention(ITEMS, state.learning),
    concepts: proficiency(ITEMS, state.learning, 'concept'),
    practical: proficiency(ITEMS, state.learning, 'practice'),
    fcp: fcpDistribution(ITEMS, state.learning),
    remaining: remainingMinutes(ITEMS, state.learning),
    acad: academicCompletion(state.tasks),
    subm: submissionRate(state.tasks),
  }), [state.learning, state.tasks])
}
