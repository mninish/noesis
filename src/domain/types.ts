// Domain types for the Phase 01 prototype. Everything here is FICTIONAL sample data.
export type ItemType = 'fact' | 'concept' | 'practice'
export type ItemStatus = 'not_started' | 'learning' | 'studied'
export type Rating = 'again' | 'hard' | 'good' | 'easy'
export type WorkStatus = 'assigned' | 'not_started' | 'in_progress' | 'work_completed'
export type SubmissionStatus = 'not_submitted' | 'submitted' | 'checked' | 'corrections'

export interface Unit { id: string; title: string; hours: number | null } // null = not provided (unknown, not zero)
export interface Topic { id: string; unitId: string; title: string; summary: string; body: string[] }
export interface LearningItem { id: string; topicId: string; type: ItemType; title: string; baselineMinutes: number }
export interface Outcome { id: string; code: string; text: string; unitIds: string[] }
export interface Flashcard { id: string; itemId: string; q: string; a: string }
export type ExerciseKind = 'code' | 'written' | 'numeric'
export interface Exercise {
  id: string; itemId: string; kind: ExerciseKind; prompt: string; starter: string
  hints: string[]            // progressive: reveal one at a time
  worked: string; unit?: string; answer?: number
}
export type Density = 'compact' | 'comfortable' | 'immersive'
export interface AcademicTask {
  id: string; title: string; kind: string
  deadline: string | null; estimateMinutes: number | null
  work: WorkStatus; submission: SubmissionStatus
}
export interface Evidence { score: number; assessed: boolean; source: string }
export interface Progress { status: ItemStatus; evidence: Evidence | null }
export interface Attempt { cardId: string; rating: Rating }

// ---- Chronos (Phase 01C) ----
export type Activity = 'study' | 'academic' | 'revision' | 'rest'
export type SessionType = 'countdown' | 'stopwatch' | 'pomodoro' | 'break'
export interface SessionRecord {
  id: string; subjectId: string; unitId?: string; topicId?: string; itemId?: string
  activity: Activity; fcp: ItemType | null; type: SessionType; taskKind?: string
  start: number; end: number; activeMs: number; pausedMs: number; plannedMs: number | null
  intention?: string; reflection?: string; status: 'completed' | 'ended-early'
  simulated: boolean   // true = fictional fixture record, false = recorded in this browser tab
}
