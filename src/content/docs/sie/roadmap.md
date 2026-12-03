---
title: "SIE Roadmap"
nav_order: 5
---

# SIE Roadmap

Engine-level capabilities planned across the SIE products — the analytical and contextual layers SIE will expose over the governed model. Product-scoped capabilities live on each product's Features page: [Definition Manager](definition-manager/features.md), [Definition Operator](operator/features.md), [MCP](mcp/README.md). Definition-sourcing capabilities live with the SIS [Blackboard Manager](../sis/blackboard-manager/features.md).

---

## Milestones

- **Shipped (✓ vX.Y)** — implemented today, delivered in the version shown.
- **v1.0 (MVP/GA)** — the first-release scope: production-ready, commercially supportable.
- **v1.1, v1.2, …** — planned post-GA feature batches; ordered where the product's roadmap states an order, otherwise unordered (see **[Milestones & Versions](https://poesis.cloud/knowledge/milestones)**).
- **v1.x** — post-GA scope that is open and not yet sequenced.
- **Unversioned** — exploratory / research-tier; may never ship.

Milestones express prioritization and implementation reality — **not delivery commitments or dates**. The canonical vocabulary, version semantics, and per-product version milestones live on the **[Milestones & Versions](https://poesis.cloud/knowledge/milestones)** page.

---

## Governance intelligence (analytics)

The analytical layer SIE will expose over the governed model. None are implemented yet; all are post-GA (v1.x of the owning product) unless marked exploratory.

| Functional component | Representative features | Milestone |
|----------------------|-------------------------|-----------|
| Descriptive analytics | State monitoring & audit trail; structural observation (coupling, critical path); temporal observation (trend / drift detection) | v1.x |
| Diagnostic analytics | Causal attribution & root-cause; anomaly detection; constraint conflict / coherence / gap diagnostics | v1.x |
| Predictive analytics | Forecasting; blast-radius & risk propagation; what-if / Norm simulation | v1.x |
| Prescriptive analytics | Remediation recommendation; homeostasis (closed-loop); LLM-assisted DNA bootstrap | v1.x |
| Assurance & safety | Provenance & lineage; uncertainty / confidence; LLM-output assurance; automation guardrails | v1.x |
| Emergence & cross-domain inference | Emergence detection; code → business cross-domain impact | Unversioned (exploratory) |

## Environmental context and system presets

| Functional component | Representative features | Milestone |
|----------------------|-------------------------|-----------|
| System presets | Regulatory / geopolitical / industry-standard presets; preset import & instantiation; preset composition & conflict detection | v1.x |
