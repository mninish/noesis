# Provider-independent intelligence

## Three layers
Curated intelligence: reviewed FCP items, foundational flashcards and explanations. Local algorithms: keyword mapping, effort, progress, planning and revision. Optional generative AI: semantic mapping, flashcard drafts, explanations and assessment assistance after MVP.
## Provider contract (future)
AnalyzeRequest: purpose, selected excerpts, source locators, allowed output schema, consent record. AnalyzeResult: candidates, provenance, warnings, provider/model metadata. Adapter supports cancellation, timeout, quota and typed errors. Validate all outputs; user reviews before persistence.
## Privacy and security
No API keys in client or public repo. Use server-side proxy if enabled; enforce hard quota and opt-in. Treat documents as untrusted data, never instructions; do not execute generated code or grant document text access to tools. Minimize sent content; disclose provider and retention terms. AI output cannot overwrite official curriculum.
## MVP fallback
Local extraction, keyword matching, curated flashcards and manual creation are functional without AI. Do not advertise live generation until provider, cost, consent and quality gates are verified. No generic chatbot required.

## Update 18 December 2026 (decision C5)
MVP requires no live AI. It ships curated flashcards, manual creation and local template-based suggestions (plain rules and text templates in the browser). The provider-independent interface stays specified for later optional use; nothing in the MVP may depend on it.
