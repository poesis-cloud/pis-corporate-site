---
title: "Test"
nav_order: 3
---

# Test

`saf integrate test` tries an organization in your environment, with your tools and your models, before your team runs it.

> Planned: this page describes the command ahead of its release, as the roadmap of the organization manager defines it. Its name and its options may still change.

```bash
saf integrate test [options]
```

## What you can do with it

- **Check the integration.** It lists the context needs no tool supplies, the tools it cannot reach and the credentials it cannot find. `--allow-missing <need>` records that a step runs without that context.
- **Run from source.** `--run <workflow>` runs a workflow from the folder of the organization, with your models and your tools, in a throwaway workspace, without packaging or publishing; `--step-by-step` stops at each step to show its verdict.
- **Measure.** `--eval <set>` runs tasks with their expected outcomes on your models, and scores the artifacts. `--compare <version>` or `--compare <models>` runs the same tasks on two versions of the organization, or on two sets of models.

## Options

| Option | What it does |
| --- | --- |
| `--allow-missing <need>` | Records that the steps of a need run without it. |
| `--run <workflow>` | Runs a workflow from source, in a throwaway workspace. |
| `--step-by-step` | Stops at each step, with its verdict. |
| `--eval <set>` | Runs a set of tasks with their expected outcomes, and scores them. |
| `--compare <version or models>` | Runs the same tasks against another version, or other models. |

## What you get

What is not integrated, what a run did step by step, or the scores of an evaluation, side by side when you compare.

## Then

[Run](../run/README.md) the organization.
