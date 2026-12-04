---
title: "SAF Agentic Harness Features"
nav_order: 1
---

# SAF Agentic Harness Features

What the harness does, feature by feature. Where its controls stop is in [Limits](limitations.md).

---

| Feature | What it does |
|---------|--------------|
| Workflow & step resolution | `resolve-step` deduces the workflow instance and its next eligible step from the logs alone; a failed step is resolved again |
| Skill & instruction injection | Workflow instructions and skills injected into the orchestrator session, step instructions and skills into each worker session, when they open |
| LLM resolution | `resolve-step-model` scores the model catalog against each step's capability weights; each adapter binds the profile to a host model and refuses an unbound catalog |
| Condition checks | Preconditions gate the dispatch; delivery and postconditions decide the step outcome; a typed [condition language](conditions.md) checked when the configuration loads |
| Organization contracts | A contract for every kind of constituent of an organization, its agents, skills, instructions, workflows, artifact kinds and access control list, which [Validate](../agentic-organization-lifecycle/build/validate.md) checks |
| A workspace of context tools | The workspace made of the tools registered at [Contextualize](../agentic-organization-lifecycle/integrate/contextualize.md): each write into a tool checked before it is made, the tools read to evaluate the conditions of a step; the harness never writes into a tool |
| Tools given to each step | Each step receives the tools its declared context needs |
| Agent write authorization | Every write authorized per path and per action, creation, update or deletion, against the access control list |
| Artifact validation | The writes of one tool call validated as one set against JSON Schema contracts; a valid set becomes one commit, an invalid one is reverted whole |
| Step transactions | Step refs, artifact locks, and promotion of a passing step instance by one compare-and-swap ([Write governance](write-governance.md)) |
| Logging | One append-only JSONL log per orchestrator or worker session; one entry per completed function call |
| Shared logs | The logs of every session shared in full, for [Observe](../agentic-organization-lifecycle/run/observe.md) |
| Recovery | `workflow-instance-busy` names the holding orchestrator session and prints the `end-session` command that releases the workflow instance |
| Host adapters | One adapter per AI assistant, over a shared base, carried by the organization's one plugin, with no file of any AI assistant in the harness: `github-copilot`, for the Copilot CLI, the GitHub Copilot app and VS Code (Session Target: Copilot), `claude-code`, for Claude Code, and one for each other AI assistant |
