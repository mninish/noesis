# Requirements and acceptance criteria

## Mandatory functional requirements
- R01 Curriculum explorer: browse subject/unit/topic and course outcomes; display source/version; missing data explicitly marked.
- R02 FCP: reviewed baseline, optional AI suggestions, personal overrides; official text immutable.
- R03 Effort: separate official contact hours, estimated self-study, actual sessions and academic workload; editable estimates.
- R04 Resources: local PDF/DOCX/TXT/Markdown import, links, tags, mapping, search, personal notes; source references retained.
- R05 Flashcards: curated and personal cards, manual creation, review history and due queue; optional AI later.
- R06 Academic work: notes, assignments, manuals, microprojects, capstone, milestones, submission/checking status.
- R07 Self-study: item-level study status, evidence, review schedule, session history; never infer mastery from writing completion.
- R08 Planner: daily/weekly plans, deadline and revision prioritization, editable/locked tasks, explicit replan acceptance.
- R09 Analytics: independent coverage, recall, concept, practice, revision, academic and time metrics; optional readiness.
- R10 Platform: account-free onboarding, adaptive UI, command palette, offline cached core, export/restore.
## Acceptance examples
Given a completed assignment, academic progress changes but learning proficiency does not. Given a reviewed flashcard, recall history and next review date persist after reload. Given no evidence, proficiency displays unassessed. Given an invalid backup, existing data remains unchanged. Given no internet after caching, local study and planning still work. Given a locked plan item, regeneration preserves it.
## Non-functional requirements
Accessibility WCAG 2.2 AA target; keyboard operation; reduced motion; responsive layout; no secret in client bundle; no required external AI; versioned schema and transactional updates; local data export; clear failure messages. Performance targets in SECURITY_PRIVACY.
## Out of scope
Attendance, faculty portal, social feed, leaderboards, automatic assignment completion, mandatory cloud accounts, full exam platform. Advanced AI, question paper analysis, integrated annotation, cross-device sync and additional semesters are backlog.

## Update 18 December 2026
R02 and R05: any mention of optional AI suggestions means post-MVP. The MVP baseline is curated content, manual creation and local template-based suggestions (decision C5).
