import type { SubmissionStatus, WorkStatus } from './types'
export const WORK: Record<WorkStatus, string> = { assigned: 'Assigned', not_started: 'Not started', in_progress: 'In progress', work_completed: 'Work completed' }
export const SUBM: Record<SubmissionStatus, string> = { not_submitted: 'Not submitted', submitted: 'Submitted', checked: 'Checked', corrections: 'Corrections needed' }
export const STATUS = { not_started: 'Not started', learning: 'Learning', studied: 'Studied' } as const
export const TYPE_NAME = { fact: 'Fact', concept: 'Concept', practice: 'Practice' } as const
