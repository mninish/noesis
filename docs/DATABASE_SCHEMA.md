# Local database and logical entities

## Persistence
Versioned curriculum JSON for official and curated baseline; IndexedDB via Dexie for personal records and imported blobs; localStorage only small non-sensitive UI preferences. Repository abstraction enables future cloud migration. All records validated with Zod; schema versions and migrations tested.
## Logical entity catalogue
Common personal fields: id (UUID), profileId, createdAt, updatedAt; timestamps ISO UTC. Optional fields explicitly nullable. Foreign keys enforced in application transactions.
- programmes, semesters, subjects, units, topics, course_outcomes, learning_items: stable dataset IDs, parent references, source/version; learning item type, title, baselineMinutes, origin, reviewStatus.
- student_profiles: displayName?, timezone; enrollments: subjectId; preferences: settings; availability: weekday/date, minutes.
- resources: name, mime, blobId?, url?, hash?, extractionStatus; resource_mappings: resourceId, item/topicId, locator, confidence, reviewed; notes: itemId?, body; flashcards: itemId, question, answer, sourceLocator, origin; practice_exercises: itemId, prompt, rubric, source.
- learning_progress: itemId, status, personalOverride?; study_sessions: itemId?, taskId?, kind, startedAt, endedAt, durationMinutes; learning_evidence: itemId, kind, score, rubricVersion, assessed, supersedesId?; recall_attempts: cardId, rating, timestamp; revision_schedules: cardId, dueAt, schedulerState, algorithmVersion; effort_estimates: itemId, baseline, override?, modelVersion.
- academic_tasks: subjectId, type, title, workStatus, submissionStatus, deadline?, estimateMinutes?; subtasks: taskId, status; submissions: taskId, submittedAt, checkedAt?, marks?, feedback?; projects: subjectId, title; milestones: projectId, deadline?, status.
- study_plans: dateRange, status, version; planned_sessions: planId, itemId?/taskId?/cardId?, start, duration, locked, status; deadlines: targetId, targetType, dueAt; examinations: subjectId, date, scope?.
## Relationships and indexes
Subject 1:N units/tasks; unit 1:N topics; topic 1:N learning items; item 1:N evidence/sessions/cards; card 1:N attempts and one current schedule; resource N:M topics/items via mappings; plan 1:N sessions. Index profileId+itemId, profileId+dueAt, profileId+subjectId, planId and cardId. Unique progress per profile/item. Blob store and source manifest are supporting stores, not counted as core logical entities.
## Integrity and migration
Atomic writes for recall attempt + schedule, evidence + progress, backup restore. Derived analytics recomputable. Migration fixture per version; pre-migration export where practical; reject newer unsupported backup. Avoid orphaned references; archive rather than destructive cascade for historical learning records. Not all logical entities required in first slice.

## Update 18 December 2026 (decisions C1, C2, C8)
- Replace the single programme reference on Subject with **ProgrammeSubject** (programmeId, subjectId, schemeVersionId, category, notes). One course PDF can apply to several programmes.
- Add **SubjectOffering** (subjectId, semesterNumber, schemeVersionId). A subject can be offered in more than one semester (for example a course labelled Semester 5/6).
- Subject identity is code + scheme version. Unknown values (hours, marks, estimates) are null, never zero.
- AssessmentComponent gains a mode: theory, practical or mixed (decision C8). Marks are optional.
