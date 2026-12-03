---
title: "Run"
nav_order: 3
---

# Run an agentic organization

Run the organization on real work, and let it develop itself from what its runs show: your team runs it in its AI assistant, and the run phase has two steps, observe and feedback. How a run executes, from a request to its human gate, is its use, not its management: [Running workflows](../../usage.md).

> This page follows SAF as its roadmap defines it: an organization is built, integrated and run with one tool, the organization manager, which the organization's plugin carries. Much of it is still planned, and its commands are described here ahead of their release.

## 1. Observe

Read what the runs of the whole team did, understand a refusal, see what a step that did not pass wrote, and recover a run that stopped. [`saf run observe`](observe.md)

## 2. Feedback

What the runs show goes back to [Build](../build/README.md): the organization's own workflows record the pain points and propose a change, two people decide, and your team's plugin is built and published again. The organization develops itself, from the processes you started with, as they were. [`saf run feedback`](feedback.md)

## Options of every command

| Option | What it does |
| --- | --- |
| `--workspace <folder>` | The workspace to work on; by default, the folder you are in. |
| `--json` | Writes the result as JSON, for a pipeline or for an agent. |
| `--dry-run` | Shows what the command would change, as a difference, and changes nothing. |
| `--yes` | Asks nothing: for a pipeline. |

A command ends with 0 when it did its job, 1 when it found something to fix, and 2 when it could not run. Your agents run the same commands: an organization that develops itself builds its own changes with them.

> SAF, the open source Systemic Agentic Framework, is in alpha preview: to try, read and criticise, not to run unattended. [Its known limits](../../agentic-harness/limitations.md).
