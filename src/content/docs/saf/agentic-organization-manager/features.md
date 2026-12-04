---
title: "SAF Agentic Organization Manager Features"
nav_order: 1
---

# SAF Agentic Organization Manager Features

What the manager does, step by step. Each step has its page in the lifecycle of an organization, with its commands and the needs it answers.

---

## Build

| Step | Features |
|---|---|
| [Generate](../agentic-organization-lifecycle/build/generate.md) | Generators for every kind of constituent; patterns and a skeleton of an organization; the import of a published organization as a seed; regeneration from what the runs showed |
| [Validate](../agentic-organization-lifecycle/build/validate.md) | Every constituent checked against the contracts of the harness; static analysis of the whole organization |
| [Test](../agentic-organization-lifecycle/build/test.md) | A test kit that runs every workflow end to end through the real harness, on a scripted model |
| [Package](../agentic-organization-lifecycle/build/package.md) | One plugin per AI assistant, carrying the organization, the harness, the adapter of the assistant and the manager, the harness's version pinned |
| [Publish](../agentic-organization-lifecycle/build/publish.md) | Publication to a marketplace, with a release policy; `saf build` on each pull request |

## Integrate

| Step | Features |
|---|---|
| [Contextualize](../agentic-organization-lifecycle/integrate/contextualize.md) | The registry of the context tools that make up the workspace; the set-up of the workspace for a team; a pipeline that checks the artifacts of the workspace on each pull request, and an optional hook before a commit |
| [Cognify](../agentic-organization-lifecycle/integrate/cognify.md) | Ratings of your intelligence models on the capabilities the harness exposes, by your own judgment |
| [Test](../agentic-organization-lifecycle/integrate/test.md) | A trial of the organization with your tools and your models, before your team runs it |

## Run

| Step | Features |
|---|---|
| [Observe](../agentic-organization-lifecycle/run/observe.md) | The logs of the whole team's runs, shared in full; the replay of a run; the recovery of a run that stopped |
| [Feedback](../agentic-organization-lifecycle/run/feedback.md) | What the runs show taken back to Build: the organization's own workflows record the pain points and propose a change; once it is merged, the organization is built and published again |
