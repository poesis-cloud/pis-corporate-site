---
title: "Feedback"
nav_order: 3
---

# Feedback

At the feedback step, what the runs show goes back to Build. The organization's own workflows record the pain points, propose a change and measure it; the organization manager generates the change, validates and tests it in the hands of the agents, and the pipeline of your team publishes it. `saf run feedback contribute` sends a change that is useful beyond your team back to the publisher of the organization.

> Planned: this page describes the command ahead of its release, as the roadmap of the organization manager defines it. Its name and its options may still change.

```bash
saf run feedback contribute <change> [options]
```

## What you can do with it

- **Let the organization find its pain points.** Its orchestrators record, at the end of a run, what was hard: the step, the signal, the evidence. You can also tell an orchestrator what was hard; it writes it down as a pain point. These workflows, their thresholds and their artifact kinds are part of the organization, written by its publisher, and run in your AI assistant.
- **Turn one into a change.** The change workflow of the organization runs on a branch of your fork: its agents generate the files of the change with [`saf build generate --from-feedback`](../build/generate.md), then validate and test it with [`saf build validate`](../build/validate.md) and [`saf build test`](../build/test.md). The holder of the organization's gate decides, and another person reviews the pull request.
- **Ship it to the whole team.** On the merge, the pipeline of your team runs [`saf build`](../build/README.md), then [`saf build publish --marketplace`](../build/publish.md): no agent holds that right. The folder of artifact files records the version it expects, each member is told which update to take, and runs in flight finish on the version they started with.
- **Give back.** `saf run feedback contribute <change>` proposes a change that is useful beyond your team to the publisher of the organization you started from, as an open source contribution.

## Options

| Option | What it does |
| --- | --- |
| `contribute <change>` | Proposes the change to the publisher of the organization you started from. |
| `--to <repository>` | Where to propose it; by default, the repository of that publisher. |
| `--message <text>` | What the change does, and why. |

## What you get

An organization that changes with its use, every change decided by people and shipped to the whole team; and, for what is useful beyond it, a contribution to the organization you started from.

## Then

The change goes back to [Build](../build/README.md): your organization develops itself.
