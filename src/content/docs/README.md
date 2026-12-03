---
title: "Poesis Documentation"
nav_exclude: true
---

# Poesis Documentation

Welcome to the user documentation for **Poesis** products.

Poesis builds products that bring **systemic governance** to organizations — replacing fragmented, manual, and permanently outdated governance practices with a continuous, machine-enforceable governance fabric.

---

## Solutions

Poesis is layered: the **GSM** standard, the **SIE** engine that implements it, **SIS** to source definitions into it, domain applications built on top such as **OIP** for the IT domain, **SAF** to build them, and **SIM**, an early-stage language model grounded in GSM and SIE context. Each solution below groups the products it ships. Delivery language across this site follows the canonical **[Milestones & Versions](https://poesis.cloud/knowledge/milestones)** page.

### [OIP — Organizational Intelligence Platform](oip/README.md)

The first domain application built on SIE. OIP is where all IT profiles converge — architects, developers, ops engineers, project managers, security officers, compliance analysts — to define, govern, and visualize the IT landscape through a single governed source of truth.

- **[Web Application](oip/web-application/README.md)** — the application every IT profile works in
  - [Overview](oip/web-application/README.md) — the THINK gap, the Definition–Execution–Observation triad, and DNA governance grammar
  - [Getting Started](oip/web-application/getting-started.md) — first steps in the application
  - [Features](oip/web-application/features.md) — the capability catalogue
  - [General Usage](oip/web-application/general-usage.md) — Directives, Norms, Ascriptions, and Frameworks in practice
  - [Usage Scenarios](oip/web-application/usage-scenarios/README.md) — role-specific workflows per IT profile
  - [Rules](oip/web-application/rules.md) — governance rules every user must know

### [SIE — Systemic Intelligence Engine](sie/README.md)

The reference implementation of GSM: the engine that hosts governed definitions, enforces their lifecycle, evaluates Norms, and executes Mechanisms.

- **[Definition Manager](sie/definition-manager/README.md)** — the authoritative API, lifecycle enforcer, and store of every governed GSM Definition. *Documentation in construction.*
  - [Features](sie/definition-manager/features.md) — the capability catalogue with milestones
- **[Definition Operator](sie/operator/README.md)** — the GSM Definition runtime for Norms and Mechanisms. *Documentation in construction.*
  - [Features](sie/operator/features.md) — the capability catalogue with milestones
- **[OTel Collector](sie/otel-collector/README.md)** — the shared OpenTelemetry collector for the SIE services. *Documentation in construction.*
- **[MCP](sie/mcp/README.md)** — the planned Model Context Protocol server giving AI agents governed SIE context; early stage. *Documentation in construction.*
- [Roadmap](sie/roadmap.md) — engine-level capabilities planned across the SIE products

### [SIS — Systemic Intelligence Sourcing](sis/README.md)

Sources GSM definitions from external artifacts — starting with code repositories — through a collaborative blackboard, feeding the SIE Definition Manager.

- **[Code Sourcer](sis/code-sourcer/README.md)** — client pipeline that sources IT artifacts — code, API contracts, infrastructure — into governed GSM definitions on the Blackboard Manager. *Documentation in construction.*
  - [Features](sis/code-sourcer/features.md) — the capability catalogue with milestones
- **[Blackboard Manager](sis/blackboard-manager/README.md)** — collaborative definition-sourcing service with a sealed, byte-stable contribution lifecycle and an append-only audit ledger. *Documentation in construction.*
  - [Features](sis/blackboard-manager/features.md) — the capability catalogue with milestones

### [GSM — the standard](gsm/README.md)

The **Generative System Model (GSM)** is the vendor-neutral standard for the THINK side of IT — *defining and governing* systems, the way OpenTelemetry standardized *observing* them. It turns governance from prose that *describes* systems into definitions that *generate* them, and every Poesis product implements it. GSM is at v1.0 — normative content frozen, publication of the document set pending — source-available under BUSL-1.1 and developed as a candidate for contribution as an open standard.

- **Specifications** — eight primitives, DNA grammar, Archetyping, and the systemic lifecycle. *Publication pending — the specification document set is being finalized for release.*
- **[Research Lab](gsm/research-lab/README.md)** — non-normative research into GSM semantics. Current **v1.0.0-beta.1**.
  - [Features](gsm/research-lab/features.md) — the capability catalogue with milestones
- **[Ontology](gsm/ontology/README.md)** — domain, standard, and legal vocabularies sourced into GSM, ready to enforce. *Documentation in construction.*
  - [Features](gsm/ontology/features.md) — the capability catalogue with milestones

### [SAF — Systemic Agentic Framework](saf/README.md)

A framework for building self-evolving agentic organizations — a deterministic harness plus organizations that define roles, workflows and artifacts, with a ready-made SAFe-shaped organization included. Today in the Copilot CLI, the GitHub Copilot app and VS Code (Session Target: Copilot), portable to any host the harness adapts to. Workflows run on your own machine, each ending at a human gate, and produce schema-validated artifacts in a Git repository you own.

- [Overview](saf/README.md) — the solution, its architecture, and its products
- **[Quickstart](saf/agentic-transformation/pilot.md#install-it)** — install the ready-made organization, initialise a workspace, run a first workflow: the pilot of situation A.
- [Agentic transformation](saf/agentic-transformation/README.md) — the three stages of a transformation, design, pilot and scale, entered where its situation starts it
- [Running workflows](saf/usage.md) — run, continue and recover a workflow instance
- [The lifecycle of an agentic organization](saf/agentic-organization-lifecycle/build/README.md) — build, integrate and run it with the organization manager
- **[SAF Agentic Organization](saf/safe-agentic-organization/README.md)** — the ready-made SAFe organization: four layer orchestrators, SAFe role authors, the expert bench, and the workflow catalog
  - [Features](saf/safe-agentic-organization/features.md) — delivered, in progress and planned
- **[SAF Agentic Harness](saf/agentic-harness/README.md)** — the engine: step resolution, condition checks, write governance, journaling
  - [Features](saf/agentic-harness/features.md) — delivered, in progress and planned
- **[SAF Agentic Organization Manager](saf/agentic-organization-manager/README.md)** — the tool that builds, integrates and runs an organization. *Planned.*
  - [Features](saf/agentic-organization-manager/features.md) — step by step, and what exists of it today

### [SIM — Systemic Intelligence Model](sim/README.md)

An early-stage effort toward a language model grounded in GSM definitions and SIE governed context. Nothing is released yet.

- **[LM](sim/lm/README.md)** — the SIM language model, exploring training against GSM / SIE governed context. *Documentation in construction.*
