---
title: "Definition Manager Features"
nav_order: 1
---

# Definition Manager Features

Capability catalogue for the Definition Manager, grouped by functional component. Capabilities of the other SIE products live on their own pages — see the [Definition Operator features](../operator/features.md), the [MCP](../mcp/README.md) product for Model Context Protocol access, the engine-level [SIE Roadmap](../roadmap.md), and, for definition sourcing, the SIS [Blackboard Manager features](../../sis/blackboard-manager/features.md).

---

## Milestones

- **Shipped (✓ vX.Y)** — implemented today, delivered in the version shown.
- **v1.0 (MVP/GA)** — the first-release scope: production-ready, commercially supportable.
- **v1.1, v1.2, …** — planned post-GA feature batches; ordered where the product's roadmap states an order, otherwise unordered (see **[Milestones & Versions](https://poesis.cloud/knowledge/milestones)**).
- **v1.x** — post-GA scope that is open and not yet sequenced.
- **Unversioned** — exploratory / research-tier; may never ship.

Milestones express prioritization and implementation reality — **not delivery commitments or dates**. The canonical vocabulary, version semantics, and per-product version milestones live on the **[Milestones & Versions](https://poesis.cloud/knowledge/milestones)** page.

---

## Capabilities

| Feature | Representative content | Milestone |
|---------|------------------------|-----------|
| GSM Definitions management RESTful API | Create, read, update, query every governed definition; live OpenAPI; isolated tenant schemas | Shipped · v1.0 (MVP/GA) |
| GSM Definitions lifecycle enforcement | Ascription lifecycle as a validated state machine (DRAFT → … → RETIRED) with referee preconditions | Shipped · v1.0 (MVP/GA) |
| GSM Definitions retention | Definitions and history retained as versioned state transitions | Shipped · v1.0 (MVP/GA) |
| Graduate data-quality conformance | At draft post the client chooses strict (reject a Definition that does not conform to its Archetype) or accepted; the API always reports which property is nonconformant and why | v1.1 |
| Enhanced DNA model | Directives and Norms applicable to any GSM primitive, not only Structures | v1.2 |
| GSM Definitions lifecycle events mediation | Lifecycle state transitions published as events other services and agents can react to, instead of polling — Kafka protocol, configurable broker | v1.3 |
| OTel signals | OpenTelemetry traces, metrics and logs emitted by the Definition Manager through the SIE [OTel Collector](../otel-collector/README.md) | v1.3 |
