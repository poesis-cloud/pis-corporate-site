---
title: "Web Application Features"
nav_order: 2
---

# Web Application Features

The Web Application's capabilities, grouped by functional component. Each section is one component of the product; the entries under it are the capabilities it provides.

## Published feature catalogue

The product's published features on [poesis.cloud](https://poesis.cloud/solutions/oip/products/web-application) map onto the functional components below:

| Published feature | Functional component(s) |
|-------------------|-------------------------|
| IT artifact factory | [Deliverables](#deliverables) |
| GSM Definitions truth sourcing management | [Truth Sourcing](#truth-sourcing), [Review](#review) |
| IT compliance evaluation | [Evaluation](#evaluation) |
| IT Copilot | [Copilot](#copilot) |
| IT impact simulation | [Simulation](#simulation) |
| GSM Definitions management | [Definition](#definition), [Lenses](#lenses), [Overview](#overview) |
| GSM Ontology management | [Ontology](#ontology) |
| RBAC and ABAC | [Admin](#admin), role-specific [Usage Scenarios](usage-scenarios/README.md) |
| OIDC / SSO | [Admin](#admin) |
| Identity-provider synchronization | [Admin](#admin) |
| Governance review sessions | [Review](#review) |

---

## Overview

Governance posture at a glance.

| Capability | What it does |
|------------|--------------|
| Dashboard | Governance posture overview: definition counts, evaluation health, and recent changes |
| Activity | Chronological activity log / audit feed of governance events |

## Definition

The authoring core — create and manage the eight GSM primitives and drive the Ascription lifecycle.

| Capability | What it does |
|------------|--------------|
| Dashboard | Definition activity and health overview |
| Registry & Inventory | Browse, search, and filter every governed definition |
| Structures | Create and inspect **Structures** (systems, services, teams, platform components) |
| Archetypes | Create and inspect **Archetypes** — JSON-Schema-typed domain schemas |
| Directives | Author **Directives** in the Governance Authoring Workspace; view a Directive's Norms, history, and impact |
| Norms | Author and inspect **Norms** (CEL assertions) |
| Mechanisms | Author and inspect **Mechanisms** (Starlark rules) |
| Interactions | Wire and inspect **Interactions** (Effector ↔ Receptor coupling) |
| Ascription lifecycle | Bring a definition under governance, diff versions, and drive status transitions (DRAFT → … → RETIRED) |

## Evaluation

Appraisal of the governed model — the bilateral appraisal-indicator system, organized by class and zone, plus regulatory compliance views.

| Capability | What it does |
|------------|--------------|
| Dashboard | Aggregate appraisal posture across all indicator classes |
| Findings | Browse findings, overall and per bilateral class |
| AA · Source Fidelity | Ascription ↔ Ascription — sourced definitions stay faithful to their source |
| AC · Comitology Compliance | Ascription ↔ Comitology — changes followed the required decision procedure |
| DD · Directive Coherence | Directive ↔ Directive — Directives are mutually coherent |
| DN · Operationalization Integrity | Directive ↔ Norm — every Directive is properly operationalized into Norms |
| NN · Norm Coherence | Norm ↔ Norm — Norms are mutually coherent, with no conflicts |
| NA · Definition Compliance | Norm ↔ Ascription — in both the meta-governance and governance zones |
| NX · Execution Compliance | Norm ↔ eXecution — in both the meta-governance and governance zones |
| Adherence matrix | Regulatory adherence matrix across frameworks and Structures |
| Conformance | Conformance dashboard — drift of reality against governed intent |

## Ontology

Browse and compose sourced governance ontologies.

| Capability | What it does |
|------------|--------------|
| Catalog | Browse available ontologies — GDPR, NIS2, ISO 25000 (SQuaRE), TOGAF 9.2, SCAP, the IT ontology, and org ontologies such as ACME Corp |
| Ontology detail | Inspect an ontology's Directives, Norms, and vocabulary |
| Stack Composer | Compose multiple ontologies into one coherent governance stack |

## Lenses

Saved, multi-dimensional views over the governed model.

| Capability | What it does |
|------------|--------------|
| Browse | Browse saved lenses (named, filtered views) |
| Edit Lens | Create and edit a lens — multi-dimensional filters over the model |
| Diagram | Render a lens as a diagram (topology / governance overlay) |

## Simulation

Explore the consequences of a change before committing it.

| Capability | What it does |
|------------|--------------|
| Impact Analysis | Cascade / blast-radius analysis across dependent definitions |

## Copilot

A governed AI assistant grounded in the definitions.

| Capability | What it does |
|------------|--------------|
| Assistant | Conversational assistant that answers and drafts from the governed model — grounded and traceable, not hallucinated |

## Review

The human governance gates — the comitology of approving change.

| Capability | What it does |
|------------|--------------|
| Review Board | Governance approvals board for pending lifecycle transitions |
| Sessions | Conduct a governance review session |
| History | Past review decisions and their rationale |

## Truth Sourcing

Connect external reality and keep the governed model in sync.

| Capability | What it does |
|------------|--------------|
| Sources | Manage connected sources (repositories, API contracts, infrastructure) |
| Source detail | Inspect a single source and what it contributes |
| Sync Jobs | Track sourcing / sync runs and their outcomes |

## Deliverables

Generate governed artifacts from definitions.

| Capability | What it does |
|------------|--------------|
| Templates | Catalog of deliverable templates (the artifact catalog) |
| Template Editor | Author and edit deliverable templates |
| Generated & Jobs | Generated deliverables and the generation jobs that produce them |

## Admin

| Capability | What it does |
|------------|--------------|
| Users | Users, roles, and permissions |
| Integrations | External-system integration settings |
| Single sign-on | Sign in through an external OIDC identity provider with single sign-on |
| Identity-provider synchronization | Reconcile identities and groups from a configured provider with local assignments |

## Guided Workflows

End-to-end walkthroughs that thread several capability areas together. They map onto the role-based **[Usage Scenarios](usage-scenarios/README.md)**.

| Workflow | Threads together | Role |
|----------|------------------|------|
| Architect: Governance Authoring & Impact Analysis | Definition → Simulation | [Architect](usage-scenarios/architect.md) |
| Security Officer: Ontology Stack Composition | Ontologies → Evaluation | [Security Officer](usage-scenarios/security-officer.md) |
| Governance Review Ceremony | Review → Definition | [Project Manager](usage-scenarios/project-manager.md) |
| Evaluation Status Transition | Evaluation → Definition | [Operations](usage-scenarios/operations.md), [QA](usage-scenarios/qa-engineer.md) |

---

For the concepts behind these capabilities, see the **[OIP overview](README.md)**; for hands-on, role-by-role workflows, the **[Usage Scenarios](usage-scenarios/README.md)**.
