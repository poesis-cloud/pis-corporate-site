---
title: "Definition Manager Features"
nav_order: 1
---

# Definition Manager Features

Capability catalogue for the Definition Manager, grouped by functional component. Capabilities of the other SIE products live on their own pages — see the [Definition Operator features](../operator/features.md), the [MCP](../mcp/README.md) product for Model Context Protocol access, the [SIE engine capabilities](../roadmap.md), and, for definition sourcing, the SIS [Blackboard Manager features](../../sis/blackboard-manager/features.md).

---

## Capabilities

| Feature | Representative content |
|---------|------------------------|
| GSM Definitions management RESTful API | Create, read, update, query every governed definition; live OpenAPI; isolated tenant schemas |
| GSM Definitions lifecycle enforcement | Ascription lifecycle as a validated state machine (DRAFT → … → RETIRED) with referee preconditions |
| GSM Definitions retention | Definitions and history retained as versioned state transitions |
| Graduate data-quality conformance | At draft post the client chooses strict (reject a Definition that does not conform to its Archetype) or accepted; the API always reports which property is nonconformant and why |
| Enhanced DNA model | Directives and Norms applicable to any GSM primitive, not only Structures |
| GSM Definitions lifecycle events mediation | Lifecycle state transitions published as events other services and agents can react to, instead of polling — Kafka protocol, configurable broker |
| OTel signals | OpenTelemetry traces, metrics and logs emitted by the Definition Manager through the SIE [OTel Collector](../otel-collector/README.md) |
