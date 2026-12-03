---
title: "SAF Agentic Organization Manager Features"
nav_order: 1
---

# SAF Agentic Organization Manager Features

What the manager will do, step by step, as the roadmap of SAF defines it. Each step has its page in the lifecycle of an organization, with its commands and the needs it answers.

**Status.** Every feature below is **planned**: none is released. Where something does part of the job today, it is said; dates are not set.

---

## Build

| Step | Features | Today |
|---|---|---|
| [Generate](../agentic-organization-lifecycle/build/generate.md) | Generators for every kind of constituent; patterns and a skeleton of an organization; the import of a published organization as a seed; regeneration from what the runs showed | The SAF Agentic Organization generates its schemas, templates, workflows and catalogs with a generator of its own; its agents and skills are written by hand |
| [Validate](../agentic-organization-lifecycle/build/validate.md) | Every constituent checked against the contracts of the harness; static analysis of the whole organization | Coherence tests in the SAF Agentic Organization's repository |
| [Test](../agentic-organization-lifecycle/build/test.md) | A test kit that runs every workflow end to end through the real harness, on a scripted model | A test rig in the SAF Agentic Organization's repository |
| [Package](../agentic-organization-lifecycle/build/package.md) | One plugin per AI assistant, carrying the organization, the harness, the adapter of the assistant and the manager, the harness's version pinned | A renderer of the Copilot plugin in the SAF Agentic Organization; the harness ships as a plugin of its own |
| [Publish](../agentic-organization-lifecycle/build/publish.md) | Publication to a marketplace, with a release policy; `saf build` on each pull request | The release workflow of each product repository publishes to the Poesis marketplace, preview channel |

## Integrate

| Step | Features | Today |
|---|---|---|
| [Contextualize](../agentic-organization-lifecycle/integrate/contextualize.md) | The registry of the context tools that make up the workspace; the set-up of the workspace for a team; a pipeline that checks the artifacts of the workspace on each pull request, and an optional hook before a commit | The workspace is the Git repository the [quickstart](../agentic-transformation/pilot.md#integrate-it) initialises, with the `init` skill |
| [Cognify](../agentic-organization-lifecycle/integrate/cognify.md) | Ratings of your intelligence models on the capabilities the harness exposes, by your own judgment | The SAF Agentic Organization ships a model catalog |
| [Test](../agentic-organization-lifecycle/integrate/test.md) | A trial of the organization with your tools and your models, before your team runs it | None |

## Run

| Step | Features | Today |
|---|---|---|
| [Observe](../agentic-organization-lifecycle/run/observe.md) | The logs of the whole team's runs, shared in full; the replay of a run; the recovery of a run that stopped | Each session's log stays on the machine that ran it; a stopped run is recovered with `end-session` ([Running workflows](../usage.md#recovering-an-interrupted-workflow-instance)) |
| [Feedback](../agentic-organization-lifecycle/run/feedback.md) | What the runs show taken back to Build: the organization's own workflows record the pain points and propose a change; once it is merged, the organization is built and published again | Three retrospective workflows in the SAF Agentic Organization |
