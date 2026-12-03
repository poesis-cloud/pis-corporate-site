---
title: "Validate"
nav_order: 2
---

# Validate

`saf build validate` checks an organization against every contract of the harness, and that it holds together: what you fix here never reaches a run.

> Planned: this page describes the command ahead of its release, as the roadmap of the organization manager defines it. Its name and its options may still change.

```bash
saf build validate [options]
```

## What you can do with it

- **Know where you stand.** One verdict per contract, for the agents, the skills, the instructions, the workflows, the artifact schemas and templates and the rights; and for each error, its file, its path, its rule and its fix.
- **Find what does not hold together.** A step that names a missing actor, instructions or artifact kind; an agent without its skill; an artifact kind without its schema or its template. What fits the organization to an environment, its context tools and its models, is checked at Integrate, by [`saf integrate test`](../integrate/test.md).
- **Keep steps light.** `--context-budget 12000` fails the steps that would inject more than that into an agent's context.
- **Keep rights tight.** It reports the rights and the tools no workflow uses.
- **Clean up.** It reports the workflows nothing launches and the artifact kinds nothing writes.
- **Fix what is certain.** `--fix` applies the fixes that change no meaning, and lists the others.
- **Check where you work.** In a pipeline, `--sarif` annotates the pull request on the lines at fault; in your editor, the same errors show as you type.

## Options

| Option | What it does |
| --- | --- |
| `--only <check>` | Runs one check, or several: `contracts`, `coherence`, `context-budget`, `rights`, `dead-content`. |
| `--context-budget <tokens>` | The most a step may inject into an agent's context. |
| `--strict` | Treats warnings as errors. |
| `--fix` | Applies the fixes that change no meaning. |
| `--sarif` | Writes the findings for the annotations of a pull request. |
| `--watch` | Validates again at each change of a file. |

## What you get

A verdict per check, then each finding with its file, its path, its rule and its fix; the command ends with 0 when the organization is valid.

## Then

[Test](test.md) the organization.
