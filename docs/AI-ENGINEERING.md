# LeadCatch — AI Engineering Architecture

Independent Moroccan Business Growth OS. This document specifies target architecture; it does not claim deployed AI services.

## Software fundamentals
Typed domain models, deterministic sales rules, separation of UI/application/domain/infrastructure, versioned schemas, migrations, idempotent commands, explicit errors, accessibility, unit/integration/end-to-end tests. Keep offline CRM operational without AI.

## ML fundamentals
Define outcomes before model selection. Use transparent heuristics as baseline. Future conversion models require consented labeled outcomes, time-based train/validation/test splits, leakage checks, calibration, subgroup performance and drift monitoring. No predictions represented as guaranteed revenue.

## LLM and RAG
Provider-neutral server-side model gateway; no browser secrets. Structured outputs validated against schemas; token budgets, timeout, retry and fallback. Retrieve only authorized tenant documents using hybrid lexical/vector retrieval, metadata filters and cited evidence. Treat retrieved text as untrusted data. Abstain when evidence is missing. Do not send customer identifiers to external models by default.

## Agents and orchestration
Capture, Quote Draft, Follow-up Draft, Recovery and Analytics agents. Deterministic workflow: input validation -> tenant authorization -> retrieval -> proposal -> policy check -> human approval -> execution -> audit. Sending messages, modifying quotes, exporting customer data and financial commitments require explicit approval. Use durable job IDs, idempotency, bounded retries and dead-letter queues. No autonomous spam.

## Operations
Server-side secrets, tenant isolation, encrypted transport/storage, scoped access, rate limits, backups and recovery drills. Track latency, errors, cost, model version, retrieval quality and workflow outcomes without logging raw personal data. Version prompts and datasets; staged deployment, rollback, incident response and kill switch.

## Evaluation
Synthetic and consented test sets in French, Darija, Arabic and English. Measure extraction accuracy, quote arithmetic, groundedness, retrieval recall, abstention, unsafe actions, prompt injection resilience, cross-tenant leakage, latency and cost. Release gates: zero unauthorized tool actions or cross-tenant disclosures in security test suite; deterministic quote totals exact; all critical regression tests green. Establish measured baseline before setting other numerical thresholds.

## Safety and ethics
Data minimization, informed consent, access/export/deletion, retention controls, human oversight, clear AI disclosure, no fabricated leads, no discriminatory scoring or covert profiling. Review Moroccan privacy and messaging requirements before cloud launch. Never train on client data without explicit permission.

## Delivery sequence
1. Local deterministic decision support and automated tests.
2. Authenticated tenant backend and data lifecycle.
3. Server-side LLM gateway and evaluated RAG.
4. Approval-gated agent workflows and operational monitoring.
5. Measured ML models only after sufficient representative outcomes.
