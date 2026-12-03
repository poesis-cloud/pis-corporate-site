---
title: "Cognify"
nav_order: 2
---

# Cognify

`saf integrate cognify` integrates the intelligence models your environment allows, each rated by you on the capabilities the harness exposes: the harness picks the model of each step from your ratings.

> Planned: this page describes the command ahead of its release, as the roadmap of the organization manager defines it. Its name and its options may still change.

```bash
saf integrate cognify <command> [options]
```

## What you can do with it

- **Know what is rated.** `saf integrate cognify capabilities` lists the nine capabilities of the harness's contract, deep-reasoning, coding, tool-use, long-context, multimodal, writing-quality, instruction-following, fast-iteration and schema-adherence, and the weight each step gives them.
- **Add your models.** `saf integrate cognify add <model> --cost 2` asks for the model's score on each of the nine, from 0 to 10, by your own judgment, or reads them with `--score deep-reasoning=9 --score coding=8 …`. No catalog is shipped, and the files of the organization do not change.
- **See the effect before a run.** `saf integrate cognify explain` shows, step by step, the model the harness would pick and its score; `--workflow` narrows it to one workflow.
- **Change with confidence.** `saf integrate cognify diff` shows which steps change model when your ratings change; the change goes through [Test](test.md) before your team uses it.
- **Keep the names of each assistant apart.** The name a model has in each AI assistant stays in its adapter: your ratings hold for every assistant.

## Options

| Option | What it does |
| --- | --- |
| `add <model>`, `edit <model>`, `remove <model>`, `list` | Read and change the models of your environment. |
| `--cost <rank>` | Where the model stands on cost, the cheapest first. |
| `--score <capability>=<0–10>` | Your score of the model on one of the nine capabilities; `add` asks for those not given. |
| `capabilities` | Lists the capabilities the harness exposes, and the weights of the steps. |
| `explain [--workflow <name>]` | Shows the model each step would get, and its score. |
| `diff [--against <file>]` | Shows the steps that change model when the ratings change. |

## What you get

The models of your environment, rated, in a file of the organization that no generation and no later version of its seed writes over.

## Then

[Test](test.md) the integration.
