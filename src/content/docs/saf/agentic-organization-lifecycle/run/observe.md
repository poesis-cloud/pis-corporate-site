---
title: "Observe"
nav_order: 2
---

# Observe

`saf run observe` reads what the runs of your team did, explains what the harness refused, lists what a step that did not pass wrote, and recovers a run that stopped. The journals are shared in full, and it derives no report from them.

> Planned: this page describes the command ahead of its release, as the roadmap of the organization manager defines it. Its name and its options may still change.

```bash
saf run observe <command> [options]
```

## What you can do with it

- **Read every run.** `saf run observe logs` reads the journals of every member's runs, shared in full in one place; `--member`, `--workflow`, `--step` and `--since` narrow them.
- **Understand a refusal.** `saf run observe explain <code>` gives the cause of a refusal and its fix.
- **Know what did not pass.** `saf run observe not-passed` lists the steps that did not pass and what each wrote: the tool, the resource, and whether the tool undid it. No other step builds on them.
- **Reproduce a failure.** `saf run observe replay <run>` replays a journaled run on a scripted model, step by step.
- **Recover.** `saf run observe recover <run>` resumes an interrupted workflow; `locks`, `release <lock>` and `prune` show and free what an interrupted session left in the folder of artifact files.

## Options

| Option | What it does |
| --- | --- |
| `logs` | Reads the shared journals. |
| `--member <member>`, `--workflow <name>`, `--step <name>`, `--since <date>` | Narrow the journals. |
| `explain <code>` | Gives the cause and the fix of a refusal. |
| `not-passed` | Lists the steps that did not pass, and what each wrote. |
| `replay <run>` | Replays a run on a scripted model. |
| `recover <run>` | Resumes an interrupted workflow. |
| `locks`, `release <lock>`, `prune` | Show and free what interrupted sessions hold in the folder of artifact files. |

## What you get

The runs of your team as they happened, the reason for each refusal, what each step that did not pass left in your tools, and runs back in working order.

## Then

[Feedback](feedback.md): what the runs show goes back to Build.
