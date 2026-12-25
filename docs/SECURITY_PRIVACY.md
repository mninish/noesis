# Security, privacy and reliability

## Threat model and mitigations
Untrusted documents: type/size validation, bounded extraction, worker isolation, sanitized rendering; never execute embedded scripts. XSS: avoid raw HTML, restrictive CSP compatible with app, safe links. Secrets: no frontend keys. Backup tampering: schema validation, size/decompression limits, checksums for corruption, reject unknown versions. Dependencies: lockfile, audit and review. Local access: browser profile is not encrypted by NOESIS; disclose shared-device risk. Future cloud: auth and row-level policies, separate review.
## Data policy
Personal data stays local by default; no advertising trackers or behavioral telemetry. External AI requires explicit consent and minimized excerpts. Provide export and delete/reset controls with confirmation. Local storage can be cleared or evicted; request persistent storage where supported but do not guarantee it.
## Backup protocol
ZIP manifest with schemaVersion, appVersion, createdAt, datasetVersion, records and blob hashes. Export all personal records and resources. Validate archive paths, limits, references and checksums; preview counts; require confirmation; pre-restore backup; transactional replacement; rollback on failure. CSV progress/cards and Markdown notes exports proposed. Merge later.
## Reliability targets
LCP <=2.5s, INP <=200ms, CLS <0.1, aim smooth 60 FPS on suitable devices. Measure rather than claim. Cache core after initial visit; show offline and save status. Storage failure must not claim success. AI outage leaves local features usable. Test migration, backup round trip, quota failure and offline reload.
## Privacy-first hybrid
No mandatory account in MVP; optional cloud later. No claim of encryption, regulatory certification or permanent free hosting.

## Update 18 December 2026 (decision C11)
Official curriculum documents are not publicly redistributed until permission is established. Only clearly labelled fictional fixtures ship in the repository and the public site.

## Phase 01C note (21 December 2026)
Optional browser notifications use the Notification API and request permission only when the person selects "Browser". Chimes are generated tones, not files. No time data leaves the browser; nothing is stored. Session reflections and journal notes are free text kept in memory in this prototype; Phase 02 storage must treat them as personal data.
