---
title: "SAF Agentic Harness Features"
nav_order: 1
---

# SAF Agentic Harness Features

What the harness does today, what is in progress and what is planned, as the roadmap of SAF defines it. Dates are not set.

---

## Delivered, in the alpha

Every feature below ships in the current pre-release, 1.0.0-alpha.3. A pre-release is not production-ready: see [Known alpha limitations](limitations.md).

| Feature | What it does |
|---------|--------------|
| Workflow & step resolution | `resolve-step` deduces the workflow instance and its next eligible step from the logs alone; a failed step is resolved again |
| Skill & instruction injection | Workflow instructions and skills injected into the orchestrator session, step instructions and skills into each worker session, when they open |
| LLM resolution | `resolve-step-model` scores the model catalog against each step's capability weights; each adapter binds the profile to a host model and refuses an unbound catalog |
| Condition checks | Preconditions gate the dispatch; delivery and postconditions decide the step outcome; a typed [condition language](conditions.md) checked when the configuration loads |
| Agent write authorization | Every write authorized per path and per action against the access control list; deletion denied in v1 |
| Artifact validation | The writes of one tool call validated as one set against JSON Schema contracts; a valid set becomes one commit, an invalid one is reverted whole |
| Step transactions | Step refs, artifact locks, and promotion of a passing step instance by one compare-and-swap ([Write governance](write-governance.md)) |
| Logging | One append-only JSONL log per orchestrator or worker session; one entry per completed function call |
| Recovery | `workflow-instance-busy` names the holding orchestrator session and prints the `end-session` command that releases the workflow instance |
| Host adapter | One `github-copilot` adapter for the Copilot CLI, the GitHub Copilot app and VS Code (Session Target: Copilot) |

Not yet: deletion of governed artifacts (declared in the privilege vocabulary, denied in v1), and concurrent workflow instances (a non-goal for now).

## In progress

| Feature | What it does |
|---------|--------------|
| Claude Code host adapter | The harness in Claude Code, beside GitHub Copilot ([saf-agentic-harness#43](https://github.com/poesis-cloud/saf-agentic-harness/issues/43)); meant to move, with the Copilot adapter, to the adapter of each AI assistant |

## Planned

| Feature | What it does |
|---------|--------------|
| Organization contracts | A contract for every kind of constituent of an organization, its agents, skills, instructions, workflows, artifact kinds and access control list, which [Validate](../agentic-organization-lifecycle/build/validate.md) checks |
| A workspace of context tools | The workspace made of the tools registered at [Contextualize](../agentic-organization-lifecycle/integrate/contextualize.md): each write into a tool checked before it is made, the tools read to evaluate the conditions of a step; the harness never writes into a tool |
| Tools given to each step | Each step receives the tools its declared context needs |
| Shared logs | The logs of every session shared in full, for [Observe](../agentic-organization-lifecycle/run/observe.md) |
| No file of any AI assistant | The adapters out of the harness, to the adapter of each assistant, which the organization's one plugin carries |
