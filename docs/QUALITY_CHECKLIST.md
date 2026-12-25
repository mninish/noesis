# Quality gates and test strategy

## Every phase
- Approved scope and requirements traceability; no unapproved features.
- Typecheck, lint, build and relevant automated tests pass; report exact commands and results.
- UI follows Eclipse; responsive and keyboard review; reduced motion; no regression.
- No secret or unauthorized paid dependency; dependency licenses reviewed.
- Documentation updated; known limitations listed; owner approval before checkpoint/next phase.
## Test layers
Unit: metric denominators, rubrics, effort, scheduler, plan locks, validation. Integration: repository transactions, migrations, resource mapping, evidence propagation, backup round trip. E2E: onboarding, pilot study, flashcard review, academic task, planner, offline reload, restore, keyboard navigation. Accessibility: automated checks plus manual focus/contrast. Performance: measure production build on representative devices.
## Release blockers
Unverified curriculum presented as official; data loss; broken restore; secrets; inaccessible core flow; required paid service; misleading mastery; academic completion affecting self-study; offline core failure after caching. Do not fabricate passing tests. Record skipped tests and why.
