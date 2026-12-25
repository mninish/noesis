# System architecture and technology stack

## Architecture
Presentation -> application use cases -> domain engines -> repository interfaces -> IndexedDB/versioned JSON. Optional external AI and future cloud adapters sit behind service interfaces. One static deployable modular monolith. UI never directly writes database or duplicates domain calculations.
## Proposed stack
React, TypeScript, Vite, React Router; Tailwind CSS, Motion, Radix UI, Lucide, Geist Sans/Mono, Cormorant Garamond, cmdk; Zustand, Dexie, Zod, React Hook Form; Fuse.js, Web Workers, PDF.js, Mammoth, JSZip, Recharts, Vite PWA; Vitest, Testing Library, Playwright, ESLint, Prettier. ts-fsrs and Tiptap are candidates, not mandatory. Verify current versions, licenses and compatibility; avoid installing unused packages.
## Directory structure
src/app, components, design-system, features/{curriculum,learning,resources,flashcards,academic,planner,analytics}, domain, engines, repositories, database, services, workers, stores, tests; public/curriculum; docs; root CLAUDE.md and README.md.
## Event contracts
Typed events STUDY_SESSION_COMPLETED, FLASHCARD_REVIEWED, LEARNING_ITEM_UPDATED, EVIDENCE_RECORDED, ACADEMIC_TASK_COMPLETED, RESOURCE_ADDED, DEADLINE_UPDATED, CURRICULUM_UPDATED, STUDY_PLAN_CHANGED. Envelope: eventId, type, occurredAt, profileId, entityId, schemaVersion. Commit authoritative data first, then notify subscribers; derived views recompute on reload. No distributed broker required. Handle duplicate notifications idempotently.
## Deployment
GitHub repository; Cloudflare Pages candidate with free pages.dev domain, static build output dist, SPA fallback; verify current free limits and deployment settings. Core PWA cached after first successful visit; external links and optional AI need internet. No mandatory backend, no cross-device sync in MVP. Supabase candidate later. Avoid claiming free forever.
