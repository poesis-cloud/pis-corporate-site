---
title: "SAF Agentic Organization Manager"
nav_order: 5
nav_section: Products
---

# SAF Agentic Organization Manager

The **SAF Agentic Organization Manager** is the one tool that builds, integrates and runs an agentic organization. A builder uses it, and so do the pipelines of an organization and its own agents, when the organization develops itself. The organization's plugin carries it: whoever installs an organization has its manager.

> **Planned.** The manager is defined by the roadmap of SAF, and none of it is released yet: its commands are described ahead of their release, and their names and options may still change. Today the [SAF Agentic Organization](../safe-agentic-organization/README.md) is built with scripts of its own, which the manager replaces ([below](#what-it-replaces)).

---

## What it does, phase by phase

| Phase | Commands | What they do |
|---|---|---|
| [Build](../agentic-organization-lifecycle/build/README.md) | [`generate`](../agentic-organization-lifecycle/build/generate.md), [`validate`](../agentic-organization-lifecycle/build/validate.md), [`test`](../agentic-organization-lifecycle/build/test.md), [`package`](../agentic-organization-lifecycle/build/package.md), [`publish`](../agentic-organization-lifecycle/build/publish.md) | Write every constituent of an organization from what defines it, check it against the contracts of the harness, run every workflow end to end on a scripted model, package one plugin, publish it. `saf build` alone validates, tests and packages, on each pull request. |
| [Integrate](../agentic-organization-lifecycle/integrate/README.md) | [`contextualize`](../agentic-organization-lifecycle/integrate/contextualize.md), [`cognify`](../agentic-organization-lifecycle/integrate/cognify.md), [`test`](../agentic-organization-lifecycle/integrate/test.md) | Register the context tools that make up the workspace, rate your intelligence models, try the organization with your tools and your models. |
| [Run](../agentic-organization-lifecycle/run/README.md) | [`observe`](../agentic-organization-lifecycle/run/observe.md), [`feedback`](../agentic-organization-lifecycle/run/feedback.md) | Read what the runs of the whole team did and recover a run that stopped; take what the runs show back to Build. |

Every command takes the same options (`--json`, `--dry-run`, `--yes`) and ends with 0 when it did its job, 1 when it found something to fix, and 2 when it could not run: a person, a pipeline and an agent run it alike.

## What it holds

- **To build:** the generators, the patterns and the skeleton of an organization, the import of a published organization as a seed; validation and static analysis; a test kit with a scripted model; the packager, which makes one plugin per AI assistant carrying the organization, the harness, the adapter of the assistant and the manager itself; publication.
- **To integrate:** the registry of context tools and the set-up of the workspace; the ratings of your intelligence models.
- **To run:** the shared logs of the runs, their replay and recovery; publishing the organization again once a change is merged.

## What it replaces

The SAF Agentic Organization builds itself today with files of its own, which the manager replaces with one tool for every organization:

| Today, in the SAF Agentic Organization | With the manager |
|---|---|
| `builds/model/generate.py`, its generator | [`saf build generate`](../agentic-organization-lifecycle/build/generate.md) |
| `tests/`, its coherence tests and its test rig | [`saf build validate`](../agentic-organization-lifecycle/build/validate.md) and [`saf build test`](../agentic-organization-lifecycle/build/test.md) |
| `builds/plugin/render_plugin.py`, its Copilot renderer | [`saf build package`](../agentic-organization-lifecycle/build/package.md) |
| its release workflow, to the Poesis marketplace | [`saf build publish`](../agentic-organization-lifecycle/build/publish.md) |
| its `init` skill and `install.sh` | [`saf integrate contextualize`](../agentic-organization-lifecycle/integrate/contextualize.md) |
| `conf/model-profiles.conf.yaml`, its model catalog | [`saf integrate cognify`](../agentic-organization-lifecycle/integrate/cognify.md): your own ratings, no catalog imposed |

## In this section

- **[Features](features.md)**: what the manager will do, step by step, and what exists of it today.

## In the SAF solution

| Product | Role |
|---|---|
| [SAF Agentic Organization](../safe-agentic-organization/README.md) | the ready-made SAFe organization, built with SAF |
| [SAF Agentic Harness](../agentic-harness/README.md) | the engine that resolves, checks and records every step and every write |
| **SAF Agentic Organization Manager** (this product) | the tool that builds, integrates and runs an organization |
