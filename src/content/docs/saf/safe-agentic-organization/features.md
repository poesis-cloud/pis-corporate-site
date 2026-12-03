---
title: "SAF Agentic Organization Features"
nav_order: 1
---

# SAF Agentic Organization Features

What the organization holds today, what is in progress and what is planned, as the roadmap of SAF defines it. Dates are not set.

---

## Delivered, on `main`

The content below is on the organization's `main` branch, which the [quickstart](../agentic-transformation/pilot.md#install-it) installs.

| Feature | What it holds |
|---------|---------------|
| [Agents](https://github.com/poesis-cloud/saf-agentic-organization/issues/1) | 38 agents: four layer orchestrators (`value-management-officer`, `solution-train-engineer`, `release-train-engineer`, `scrum-master`), 9 SAFe roles that author artifacts and a 25-expert bench of real IT jobs (site reliability, observability, data protection, security, finance, UX, …) |
| [Skills](https://github.com/poesis-cloud/saf-agentic-organization/issues/2) | One craft skill per agent: its authoring guide for the artifacts it owns and its lens on each artifact it challenges, injected per step by the harness |
| [Workflows](https://github.com/poesis-cloud/saf-agentic-organization/issues/3) | 61 governed workflows across the four SAFe layers (36 challenge loops, 11 transitions, 10 event records, 4 gate decisions), each ending at a human gate; harness-checked conditions: no acceptance without challenge, the owner answers every finding, no item moves past refinement unchallenged, approved parents only |
| [Instructions](https://github.com/poesis-cloud/saf-agentic-organization/issues/4) | A step contract, a step pattern and a workflow brief per step, and the orchestrators' four duties and catalog, injected when worker and orchestrator sessions open; context budgets are tested |
| [Artifacts](https://github.com/poesis-cloud/saf-agentic-organization/issues/5) | 34 artifact kinds with JSON Schemas and templates, including a generic challenge packet and a challenge ledger on every main artifact, each recording its `stepOutcomes` |

In the alpha it also holds what moves out of it in the target of SAF: a model catalog, which [Cognify](../agentic-organization-lifecycle/integrate/cognify.md) replaces with your own ratings; its generator, its tests and its Copilot renderer, an `init` skill and a one-line installer, which the [organization manager](../agentic-organization-manager/README.md) replaces.

## In progress

| Feature | What it does |
|---------|--------------|
| [Claude Code plugin](https://github.com/poesis-cloud/saf-agentic-organization/issues/37) | The organization in Claude Code, beside GitHub Copilot; meant to move to the adapter of each AI assistant |

## Planned

| Feature | What it does |
|---------|--------------|
| AI-Native SAFe | An update of the organization to AI-Native SAFe; its features are not defined yet |
| [Pain-point capture from runs](https://github.com/poesis-cloud/saf-agentic-organization/issues/19) | Orchestrators record the pain points of a run, with their evidence, so that retrospectives work from facts |
| [Organization-change workflow](https://github.com/poesis-cloud/saf-agentic-organization/issues/20) | The improvements decided in a retrospective applied by a governed workflow; today the owner of the change applies it, with no workflow, validation or gate |
| [Organization-change scorecard](https://github.com/poesis-cloud/saf-agentic-organization/issues/21) | Every accepted change to the organization measured |
| [Organization-upgrade workflow](https://github.com/poesis-cloud/saf-agentic-organization/issues/22) | A workspace moved to a new version of its organization without losing its own improvements |
