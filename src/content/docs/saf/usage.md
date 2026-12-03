---
title: "Running workflows"
nav_order: 2
---

# Running workflows

Running is the use of an agentic organization, whichever way it was built: installed as it is, adapted, generated from your documentation, or built by Poesis. Every organization on SAF runs the same way, whatever its trade, because the harness that runs it knows no methodology; and it evolves as it is used.

This page shows how a run executes, as the alpha preview runs it: how a workflow runs, from your first request to the user gate, how to continue a workflow instance, and how to recover one that an interruption left busy. It assumes you installed an organization, as the [quickstart](agentic-transformation/pilot.md#install-it) does; how runs are observed and fed back into the organization is in [Run](agentic-organization-lifecycle/run/README.md).

---

## A run in five moves

Whatever the organization, every run has the same five moves, and the harness guarantees them:

1. **You state a need**, in your own words, to the orchestrator of your scope. It maps the need to one workflow, and asks before it starts.
2. **Agents take the steps**: one step, one agent in a declared role, one deliverable. The harness resolves each step, its model and the context the agent needs. Each agent works with a small context (a few short instructions, one craft skill and one template), so it does one thing well.
3. **Every deliverable is checked**, against its contract, its conditions and the permissions of the role that wrote it. Where the organization says so, expert agents challenge it before a person sees it.
4. **People decide.** Each workflow ends at a human gate, where you accept, raise concerns or reject. Nothing is accepted until a person decides, and the decision is recorded: the next workflow starts from it.
5. **The organization remembers.** Deliverables, decisions and the journal of every step accumulate in the shared workspace: the memory the next run builds on.

The rest of this page follows one run of the ready-made organization through these moves.

## Talk to the orchestrator of your layer

You talk to one of four orchestrators, one per SAFe layer. Each one writes, or thickens, work items of its layer's grain:

| Orchestrator | Layer | Grain |
|---|---|---|
| `value-management-officer` | Portfolio | Epic |
| `solution-train-engineer` | Large Solution | Capability |
| `release-train-engineer` | ART | Feature |
| `scrum-master` | Team | Story |

State your concern in your own words: you don't name a ceremony or a workflow. The orchestrator maps the concern to the one workflow of its layer whose purpose matches, or tells you which other orchestrator to invoke. The [SAF Agentic Organization](safe-agentic-organization/README.md#the-workflow-catalog) page lists the 61 workflows. You can start at any layer: Essential SAFe needs only the ART and Team orchestrators.

## Run a first workflow

Select `release-train-engineer` and write, for example:

```text
We need customers to be able to export their invoices as PDF.
```

The orchestrator recognises a Feature and proposes the `feature-refinement` workflow. Its steps, each acted by one agent and delivering one artifact: the owner drafts, six experts each challenge, the owner revises.

| # | Step | Actor | Artifact |
|---|---|---|---|
| 1 | `draft` | `product-manager` | `feature` |
| 2 | `challenge-system-architect` | `system-architect` | `challenge` |
| 3 | `challenge-software-engineer` | `software-engineer` | `challenge` |
| 4 | `challenge-quality-engineer` | `quality-engineer` | `challenge` |
| 5 | `challenge-security-expert` | `security-expert` | `challenge` |
| 6 | `challenge-ux-designer` | `ux-designer` | `challenge` |
| 7 | `challenge-data-protection-officer` | `data-protection-officer` | `challenge` |
| 8 | `revise` | `product-manager` | `feature` |

Each expert reads the draft through its own lens and writes one challenge packet (findings, evidence, the smallest change that would resolve each, and a verdict). An expert whose lens does not apply says so in one line. The Product Manager then answers every finding in the Feature's challenge ledger: accepted, rejected with a reason, or deferred to a named place. See [the challenge loop](safe-agentic-organization/README.md#the-challenge-loop).

What happens next:

1. **Assent.** The orchestrator names the workflow and asks for your assent. It starts nothing before you agree.
2. **Resolution.** The orchestrator asks the harness `resolve-step` for the workflow. The harness opens a new workflow instance (or continues the latest open one, see [below](#continue-a-workflow-instance)) and returns the next eligible step, verbatim from the workflow configuration: its actor, skills, instructions, artifact kind and conditions. The orchestrator then asks `resolve-step-model` for the model.
3. **Dispatch, one worker session per step.** The orchestrator dispatches the step to its actor, on the resolved model (`task` in the Copilot app / CLI, a subagent in VS Code). The harness checks the step's preconditions first and denies the dispatch when one fails. The worker session opens with the step's instructions and skills injected. It is the step instance: one worker session, one agent, one artifact instance.
4. **Governed writes.** Every write of the worker session is authorized, validated and committed onto its step ref (see [Write governance](agentic-harness/write-governance.md)). An invalid write is reverted, and the actor is told why.
5. **Step outcome.** When the dispatch returns, the harness checks that the step instance delivered exactly one artifact instance of its declared kind and that its postconditions hold. On pass, it promotes the step instance into the workspace branch. On fail, it withholds it; the orchestrator asks `resolve-step` again, the same step comes back, and the new step instance continues the failed one's work. You don't see step retries.
6. **The user gate.** When every step has a passing step instance, `resolve-step` answers `no-next-step`. The orchestrator returns the workflow's main artifact (here the `feature`) with the verdict of each expert and the findings the owner rejected or deferred, and waits. You accept, raise concerns, or reject. To **accept**, start a new session and say so: the item's `*-transition` workflow (here `feature-transition`) records the move and re-renders the Kanban, or, for an artifact with no state, a gate-decision workflow records your decision. To raise concerns or **reject**, start a new session and state them: the same workflow runs again as a new workflow instance, with your concerns as its subject. A gate decision that accepts an artifact is refused unless an expert challenged it.

```mermaid
sequenceDiagram
    actor U as You
    participant O as Orchestrator
    participant H as Harness (hooks)
    participant W as Worker (actor)
    U->>O: concern
    O->>U: workflow proposal
    U->>O: assent
    loop each step
        O->>H: resolve-step, resolve-step-model
        H-->>O: step resolution, model
        O->>W: dispatch (preconditions checked)
        W->>H: writes (authorized, validated, committed)
        W-->>O: return
        H-->>O: outcome: promoted or withheld
    end
    H-->>O: no-next-step
    O->>U: main artifacts at the gate
```

Agent replies and reports are indicative. The committed artifacts are the only evidence: each step appends a `stepOutcomes` entry (`written`, `revised`, `confirmed`, `no-change` or `none`) to the artifact it commits, so a step that decides "no change" still commits its decision.

## How the orchestrator asks the harness

The orchestrator asks with one plain shell command, alone in its tool call, for example on the Copilot app / CLI:

```text
& <venv python> <harness.py> resolve-step --workflow-slug feature-refinement
```

(Linux and macOS: without the leading `&`.) The shell never runs that line, and no hook edits it. The harness hook recognizes the request, runs the function for the orchestrator session that the host observed, and returns the JSON report **as a hook denial** whose reason starts with `SAFe agentic harness RESULT (<function>)`. That denial is the successful answer: the orchestrator acts on it and does not re-issue the command. Only a reason starting with `SAFe agentic harness REJECTED` means the request was refused; it names the problem and the accepted line.

The orchestrator never adds `--session-id`, environment assignments, chaining or redirection. No permission rule or approval is needed, also in autopilot. Bench agents never ask the harness: an actor that tries is refused with `not-facilitator`.

## One workflow instance per orchestrator turn

On both hosts, an orchestrator session is **one turn**: it opens when you send a prompt to an orchestrator and ends when the orchestrator returns to you. A worker session opens at each dispatch and ends when the actor returns.

- An orchestrator session drives at most one workflow instance. Asking it for another workflow is refused with `session-instance-bound`, even after `no-next-step`.
- It resolves one step at a time. A second `resolve-step` while a step is in flight is refused with `step-in-flight`.
- After the gate, the organization's orchestrators name the workflow that comes next (for example `feature-transition` to record your decision) and ask you to run it in a **new conversation**: `copilot --agent poesis-saf-agentic-organization:<orchestrator>`, or the agent picker. Reaching an outcome often takes several runs (refine, record the decision, plan). Ask the orchestrator to "drive to the gate" and it answers with the plan of runs, one conversation each, and starts only the first.

## Continue a workflow instance

A workflow instance outlives its orchestrator sessions. The orchestrator may return to you before the end, for example when a precondition fails on state only you can produce: `pi-planning` is refused while no Feature is `ready`. Your next prompt to the same orchestrator about the same concern opens a new orchestrator session, and `resolve-step` **continues the latest open workflow instance** of that workflow. It never replaces it: starting over a half-finished workflow instance is not supported. A step that failed comes back, and its new step instance builds on the failed step instance's step ref when the workspace branch has not moved since.

A new orchestrator session can continue a workflow instance only once the previous orchestrator session has ended or concluded its step. Otherwise `resolve-step` answers `workflow-instance-busy`.

## Recovering an interrupted workflow instance

**Symptom.** `resolve-step` answers `state-error` with code `workflow-instance-busy`, and the workflow instance stays stuck.

**Cause.** The host interrupted a run (a crash, a force-quit, a killed terminal) while an orchestrator session held an unfinished step resolution, and the end of that orchestrator session was never observed. Ending an orchestrator or worker session is best-effort, so the harness still counts that orchestrator session as the live driver of the workflow instance, and refuses every other orchestrator session.

**Find the holder.** The error message names the holding orchestrator session and prints the exact command that ends it, with the effective framework layout set in its environment. In a POSIX shell, for example:

```text
… run: FRAMEWORK_DIR=/path/to/framework FRAMEWORK_WORKSPACE_DIR=/path/to/framework/workspace … /path/to/.venv/bin/python /path/to/harness.py end-session --session-id=<holder id>
```

On Windows it is rendered for PowerShell:

```text
… run: $env:FRAMEWORK_DIR='C:\path\to\framework'; … & 'C:\path\to\.venv\Scripts\python.exe' 'C:\path\to\harness.py' 'end-session' '--session-id=<holder id>'
```

**Recover.** Only if that orchestrator session is really gone, run the printed command from your own terminal, as printed. Then retry: the next orchestrator session continues the workflow instance and resolves its unfinished step again.

**Why this is safe.** `end-session` only appends the ending entry to the holder's log. The harness refuses every later call from an ended orchestrator or worker session (`session-ended`), so even if the holder was in fact still alive, it can no longer resolve, gate or conclude a step: the new orchestrator session is the only driver of the workflow instance.

An interrupted worker session needs no manual step. Its step ref, its artifact locks and its bytes in the working tree stay in place, and the next step instance of the same step continues it.

## Where the results are

In the workspace repository:

- **Artifacts** — promoted step instances fast-forward the checked-out branch, one commit per validated write; `git log` shows them, each commit message naming its worker session.
- **Logs** — `logs/<sessionId>.log.jsonl`, one append-only file per orchestrator or worker session; each journaled harness call appends one entry. The folder is excluded from Git.
- **Harness refs** — `git for-each-ref refs/harness/` lists the step refs (every step instance's commits, promoted or not) and the artifact locks still held. They are local-only.

Push the workspace branch to share the accepted artifacts; the harness refs and logs stay on your machine.

## How the organization evolves

The organization evolves as it is used: what its runs show, its people revise in its own files (agents, workflows, rules and templates), reviewed like code. Capturing pain points from runs, and workflows that change and upgrade the organization from that evidence, are planned: follow them on the [public roadmap](https://github.com/poesis-cloud/saf-agentic-organization/issues).

## Every organization runs this way

- **The ready-made organization**, for scaled agile delivery, is available in alpha preview: see its [roster and workflows](https://github.com/poesis-cloud/saf-agentic-organization/blob/main/docs/catalog.md).
- **Your own organization**, declared on the harness from your documentation or adapted from a ready-made one, runs exactly the same way: see [what an organization is made of](agentic-organization-lifecycle/build/README.md#what-an-organization-is-made-of).
- **An organization built by Poesis**, with your people: Poesis maps how one scope really works, generates the seed of its agentic organization, and runs a first workflow with your people (its [design](agentic-transformation/design.md), then its [pilot](agentic-transformation/pilot.md)).
- **More ready-made organizations** are planned. They will join the [SAF marketplace](https://github.com/poesis-cloud/saf-marketplace) as plugins, next to the first one, and run the same way.

## Getting help

Community support carries no response-time commitment: it is not a support contract.

- **Ask and report.** Questions, bugs and proposals go to the issue tracker of the repository concerned ([harness](https://github.com/poesis-cloud/saf-agentic-harness/issues), [organization](https://github.com/poesis-cloud/saf-agentic-organization/issues), [marketplace](https://github.com/poesis-cloud/saf-marketplace/issues)), or to [GitHub Discussions](https://github.com/orgs/poesis-cloud/discussions), where anyone can read them and answer.
- **Read the documentation.** The [quickstart](agentic-transformation/pilot.md#install-it), this page, the [usage model](https://github.com/poesis-cloud/saf-agentic-organization/blob/main/docs/usage-model.md) and the [known limitations](agentic-harness/limitations.md).
- **Follow what comes next.** Each repository keeps its roadmap in the open: every planned feature is a public issue you can follow, discuss or take on.
- **Contribute.** Fork, change and open a pull request, each commit signed off under the Developer Certificate of Origin ([Contributing](contributing.md)).

For a commitment, on a scope, access, timing and terms written down before any work starts, [a pilot by Poesis](https://poesis.cloud/agentic-transformation/pilot/).
