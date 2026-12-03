---
title: "Integrate"
nav_order: 2
---

# Integrate an agentic organization

Fit an organization to your environment once, before your team runs it, in three commands: the context tools that make up its workspace, the intelligence models it uses, and a test. The organization itself does not change, and your team's members integrate nothing: they run it as it was integrated.

> This page follows SAF as its roadmap defines it: an organization is built, integrated and run with one tool, the organization manager, which the organization's plugin carries. Much of it is still planned, and its commands are described here ahead of their release.

## 1. Contextualize

Register the context tools the workflows need, the folder of its artifact files, a Git repository of its own apart from code, and your tracker or your code host where a workflow needs them; then set the workspace up for your team. [`saf integrate contextualize`](contextualize.md)

## 2. Cognify

Rate the intelligence models you use on the capabilities the harness exposes, by your own judgment: no catalog is imposed. [`saf integrate cognify`](cognify.md)

## 3. Test

Try the organization with your tools and your models before your team runs it. [`saf integrate test`](test.md)

## Options of every command

| Option | What it does |
| --- | --- |
| `--org <folder>` | The organization to work on; by default, the folder you are in. |
| `--json` | Writes the result as JSON, for a pipeline or for an agent. |
| `--dry-run` | Shows what the command would change, as a difference, and changes nothing. |
| `--yes` | Asks nothing: for a pipeline. |

A command ends with 0 when it did its job, 1 when it found something to fix, and 2 when it could not run. Your agents run the same commands: an organization that develops itself builds its own changes with them.

> SAF, the open source Systemic Agentic Framework, is in alpha preview: to try, read and criticise, not to run unattended. [Its known limits](../../agentic-harness/limitations.md).

## Then

- [Run it](../run/README.md) on real work.
