---
title: "Build"
nav_order: 1
---

# Build an agentic organization

Build an agentic organization with the organization manager, in five commands, from what defines it: written procedures, templates and role descriptions, as they are today.

> This page follows SAF as its roadmap defines it: an organization is built, integrated and run with one tool, the organization manager, which the organization's plugin carries. Much of it is still planned, and its commands are described here ahead of their release.

## What an organization is made of

Plain files, in a repository of its own:

```text
your-organization/
├── agents/          one per agent: the orchestrators you talk to, the specialists that each take one step
├── skills/          one craft skill per agent, given to it at each step it takes
├── instructions/    the shared ones (the step contract, the step patterns, the duties of an orchestrator), one brief per workflow
├── workflows/       the steps of each workflow: its actor, its instructions and skills, the artifact it delivers
├── artifacts/       one JSON Schema per kind of artifact
├── templates/       one template per kind of artifact
└── conf/            the rights of each role
```

A few rules keep it sound:

- **One step, one agent, one artifact.** Each step names its actor and the one artifact it must deliver; the harness accepts the step only when it did.
- **Keep each step's context small.** What an agent is given at a step is paid for at every run: a few short instructions and one skill.
- **Let experts challenge.** Expert agents challenge each main artifact before a person sees it, and every workflow ends at a human gate.
- **Generate, then edit.** The generators of the organization manager write every file from the description of the organization; edit any of them, and the checks say when the files no longer hold together.

## 1. Generate

Start the organization, have your own coding agent draft its description from your documents, its roles, its artifact kinds and its workflows, and generate every constituent from it: agents, skills, instructions, artifact schemas and templates, workflows and access control lists. [`saf build generate`](generate.md)

## 2. Validate

Check it against every contract of the harness, and that it holds together. [`saf build validate`](validate.md)

## 3. Test

Run every workflow end to end through the real harness, on a scripted model: no model call, no cost. [`saf build test`](test.md)

## 4. Package

Package one plugin, which carries your organization and everything else of SAF. [`saf build package`](package.md)

## 5. Publish

Publish it where your team gets it. [`saf build publish`](publish.md)

## One command for every pull request

`saf build` alone validates, tests and packages, in this order, and stops at the first step that fails: what the pipeline of an organization runs on each of its pull requests.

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

- [Integrate it](../integrate/README.md) into your environment.
- [Run it](../run/README.md) on real work.
