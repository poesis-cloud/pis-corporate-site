---
title: "Test"
nav_order: 3
---

# Test

`saf build test` runs the workflows of an organization end to end through the real harness, on a scripted model: no model call, no cost, and the same result every time.

> Planned: this page describes the command ahead of its release, as the roadmap of the organization manager defines it. Its name and its options may still change.

```bash
saf build test [<workflow>[/<step>]] [options]
```

## What you can do with it

- **Run everything.** Every workflow, step by step, as an AI assistant would drive it, with the verdict of the harness at each step and the artifact each step delivers.
- **Focus.** `saf build test feature-refinement` runs one workflow; `saf build test feature-refinement/revise` runs one step.
- **Cover every condition.** Each condition is tried with a case that passes and a case that fails; `--coverage` lists the conditions and the steps no case covers yet.
- **Check what a step delivers.** A case states the artifact a step must deliver: its kind, its schema, the fields it must hold.
- **Write the script once.** `--record` writes the skeleton of a scripted model from the workflows, for you to fill in.
- **Gate the pull requests.** `--junit report.xml` gives the pipeline a report it reads.

## Options

| Option | What it does |
| --- | --- |
| `<workflow>[/<step>]` | The workflow, or the step, to run; by default, every workflow. |
| `--coverage` | Lists the conditions and steps no case covers. |
| `--record` | Writes the skeleton of a scripted model. |
| `--cases <folder>` | Where the cases are; by default, `tests/`. |
| `--fail-fast` | Stops at the first failure. |
| `--junit <file>` | Writes a report for a pipeline. |

## What you get

For each workflow, its steps, their verdicts and their artifacts; then each failure with the journal of its step.

## Then

[Package](package.md) the organization.
