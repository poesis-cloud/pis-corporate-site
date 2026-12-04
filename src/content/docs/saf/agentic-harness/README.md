---
title: "SAF Agentic Harness"
nav_order: 4
nav_section: Products
---

# SAF Agentic Harness

The **SAF Agentic Harness** is the engine of SAF. It resolves each step of a workflow, the model of the step and its context (instructions and skills, injected when a session opens); it checks every condition and every write; and it records all of it in a journal, from persisted state and validated configuration only. The agents write the content and judge within a step; the harness resolves, checks and records, and never writes content.

The harness does not orchestrate. The **orchestrator agent** converses with you, starts a workflow on your assent and dispatches its steps; the harness answers what comes next and whether each step delivered.

The harness core is **methodology- and host-agnostic**. It knows nothing of SAFe and nothing of any AI assistant: the organization and its workspace are given to it as paths (`FRAMEWORK_DIR`, `FRAMEWORK_WORKSPACE_DIR`), and each AI assistant is bound to it by an adapter with its own specification.

---

## Its part in each phase

It offers you no command: the hooks of your AI assistant and the orchestrator call its functions.

- **[Build](../agentic-organization-lifecycle/build/README.md).** Every constituent of an organization is written against its contracts, and [Validate](../agentic-organization-lifecycle/build/validate.md) checks them with its validation; [Package](../agentic-organization-lifecycle/build/package.md) pins its version in the organization's plugin.
- **[Integrate](../agentic-organization-lifecycle/integrate/README.md).** It loads the registry of context tools and refuses one that does not resolve; it gives each step the tools it needs; it picks the model of each step from the ratings of whoever integrated the organization ([Cognify](../agentic-organization-lifecycle/integrate/cognify.md)).
- **[Run](../agentic-organization-lifecycle/run/README.md).** It governs and journals every step and every write; the logs of the whole team are shared with the [organization manager](../agentic-organization-manager/README.md).

## What it ships

The harness is a plugin of its own, `poesis-saf-agentic-harness`, on the Poesis marketplace, `poesis-saf-preview`, installed as the [quickstart](../agentic-transformation/pilot.md#install-it) says. It ships:

- **the harness core**: the twelve functions, from `start-session` to `end-session`, driven by declarative workflow contracts with CEL conditions;
- **contracts for everything an organization is made of**: its agents, skills, instructions, workflows, artifact kinds and access control list, each checked when the organization is built;
- **step transactions**: each step instance writes onto its own step ref, under artifact locks, and enters workspace state only by promotion;
- **the condition language**, type-checked when the configuration loads;
- **the recovery procedure** for a workflow instance an interrupted orchestrator session left busy;
- **JSON Schema contracts** for the configuration, the logs and the adapter bindings.

It holds no file of any AI assistant: each assistant is bound to it by its own adapter, over a shared adapter base, which the organization's one plugin carries. See [AI assistants](#ai-assistants).

Requirements: Python 3.10 or later, Git 2.38 or later, and a Git identity in the governed workspace. The workspace the [quickstart](../agentic-transformation/pilot.md#integrate-it) initialises is a Git repository.

## What it does

- **Step resolution**: `resolve-step` returns the next eligible step of a workflow instance, deduced from the logs alone; no agent selects steps. A failed step is resolved again.
- **Model resolution**: `resolve-step-model` scores the organization's model catalog against the step's declared capability weights and returns a canonical model profile; each host adapter maps that profile to a host model.
- **Context injection**: the orchestrator session receives its workflow instructions and skills when it opens; each worker session receives its step's instructions and skills.
- **Condition checks**: preconditions gate the dispatch of a step; delivery and postconditions decide its outcome. Conditions are written in a typed [condition language](conditions.md).
- **Write governance**: every write is authorized against the access control list, validated against its artifact schema, and committed onto the step instance's step ref; only a passing step instance is promoted into the workspace branch. See [Write governance](write-governance.md).
- **Journaling**: every completed function call appends one entry to the log of the orchestrator or worker session it ran in (the few exceptions are listed in [Outcomes and refusal codes](outcomes.md)), so the delivery history is an audit trail, not a chat scrollback. The logs of every session are shared in full.
- **A workspace made of your context tools**: the tools registered at [Contextualize](../agentic-organization-lifecycle/integrate/contextualize.md), a tracker, a code host, a folder of files under Git. The agents write into the tools themselves; the harness checks each write before it is made, reads the tools to evaluate the conditions of a step, and never writes into a tool. Each step receives the tools its declared context needs.

## AI assistants

The harness runs in GitHub Copilot, through the Copilot CLI, the GitHub Copilot app and VS Code, in Claude Code, and in other AI assistants: one adapter per assistant, over a shared adapter base. The adapters are `github-copilot`, for the Copilot CLI, the GitHub Copilot app and VS Code (Session Target: Copilot), `claude-code`, for Claude Code, and one for each other AI assistant.

## How it is invoked

There is no general-purpose harness CLI for you to drive. `harness.py` is one entry point into the twelve functions (`python3 harness.py <function> [flags]`), and its callers are:

- **the host adapter's hooks**, which call `start-session`, `end-session`, the context functions and the check functions at the host's lifecycle events;
- **the orchestrator**, which asks for `resolve-step` and `resolve-step-model` with one plain command that the hook runs for it (see [How the orchestrator asks the harness](../usage.md#how-the-orchestrator-asks-the-harness));
- **you**, in one case only: ending the orchestrator session that holds an interrupted workflow instance with `end-session` ([recovery procedure](../usage.md#recovering-an-interrupted-workflow-instance)).

## Reference

How it works, page by page:

- [Features](features.md): what it does, feature by feature.
- [Session model](sessions.md): orchestrator and worker sessions; workflow, step and artifact instances.
- [Functions](functions.md): the twelve functions at a glance.
- [Write governance](write-governance.md): authorization, validation, step refs, artifact locks, promotion.
- [Condition language](conditions.md): variables, the typing rule, examples.
- [Outcomes and refusal codes](outcomes.md): statuses, error codes, what to do.
- [Limits](limitations.md): where its controls stop, by design.

The canonical specification of the harness core, its terminology, invariants, the twelve-function contract, design and implementation, is [`def/core/spec.md`](https://github.com/poesis-cloud/saf-agentic-harness/blob/main/def/core/spec.md). The host binding has its own specification: [`github-copilot`](https://github.com/poesis-cloud/saf-agentic-harness/blob/main/def/adapter/github-copilot/spec.md).

## In the SAF solution

| Product | Role |
|---|---|
| [SAF Agentic Organization](../safe-agentic-organization/README.md) | the ready-made SAFe organization, built with SAF |
| **SAF Agentic Harness** (this product) | the engine that resolves, checks and records every step and every write |
| [SAF Agentic Organization Manager](../agentic-organization-manager/README.md) | the tool that builds, integrates and runs an organization |
