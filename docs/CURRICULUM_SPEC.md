# Curriculum data specification

## Hierarchy and provenance
Programme > scheme > semester > subject > unit > topic > optional subtopic > derived learning item. Course outcomes can map to multiple units/items. Preserve official wording, code, version, credits, teaching hours, assessment structure and practical lists when present. Never infer missing fields.
## Candidate subject inventory (unverified)
Client Side Scripting; Management; Software Testing; Mobile Application Development; Emerging Trends in Computer Engineering and IT; Capstone Project; electives Machine Learning and Digital Forensic and Hacking Techniques. Confirm exact titles, codes and grouping from official documents.
## Ingestion workflow
1. Obtain official PDF or portal record; record URL, retrieval date, version and checksum.
2. Extract text and tables; manually compare against original pages.
3. Normalize identifiers without changing wording; map outcomes and assessment components.
4. Validate uniqueness, references and totals where stated; record discrepancies.
5. Review derived FCP separately; publish versioned JSON with source manifest.
## Proposed data contract
Subject: id, programmeId, semesterId, code, title, schemeVersion, sourceId, credits?, contactHours?, assessmentComponents[]. Unit: id, subjectId, order, title, hours?, sourceLocator. Topic: id, unitId, parentTopicId?, text, order, sourceLocator. Outcome: id, subjectId, code, text. Source: id, url, retrievedAt, version, sha256, reviewStatus. Nullable values mean unknown, not zero.
## Update policy
Stable IDs across revisions where meaning unchanged; explicit mapping for changed/removed topics; retain historical references and never silently delete student progress. Demo data must be labeled and kept separate from verified datasets.
## Release gate
No production subject marked verified until official source and reviewer record exist. Pilot can use clearly labeled fixtures for UI development.

## Update 18 December 2026
- Data contract follows DATABASE_SCHEMA update (C1, C2). Assessment supports theory, practical and mixed (C8).
- Source manifest per official file: URL, retrieval date, MSBTE approval date, version label, SHA-256, review status. Multiple dated versions of one course may exist; the canonical one is chosen when the official PDFs are in hand (C3, deferred).
- Official PDFs are stored locally in data/sources/ (git-ignored) and are not redistributed publicly until permission is established (C11).
- Capstone applicability is provisional (C7). Elective enrollment rules are not hardcoded (C6).
