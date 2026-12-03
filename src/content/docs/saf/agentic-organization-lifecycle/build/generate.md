---
title: "Generate"
nav_order: 1
---

# Generate

`saf build generate` writes the constituents of an organization: from nothing, from your documents, from an organization already published, or from what its runs showed. Every file it writes is yours to edit, and it never writes over one. It writes neither the workspace nor the intelligence models: they come from [Integrate](../integrate/README.md).

> Planned: this page describes the command ahead of its release, as the roadmap of the organization manager defines it. Its name and its options may still change.

```bash
saf build generate [<kind> <name>] [options]
```

## What you can do with it

- **Start an organization.** `saf build generate --new` asks for its name, the name of its plugin, its layers and the AI assistants it targets, or reads them from a file with `--answers`. It writes the skeleton: one worked example of each contract, an orchestrator, an author, a challenger, a workflow that drafts, challenges, revises and ends at a human gate, an artifact kind with its schema, its template and its rights, and the pipelines that call the organization manager. The skeleton validates, tests and packages as it is.
- **Draft it from your documents.** `saf build generate --from ./procedures` prepares a session for your own coding agent: the contracts of the harness, the generators, the checks, and your documents. The agent drafts the description of the organization, its roles, its artifact kinds and its workflows; the generators write the rest.
- **Add one element.** `saf build generate agent release-manager --layer team`, `saf build generate workflow incident-review --pattern challenge-loop` or `saf build generate artifact-kind risk-register` writes the element and wires every file that depends on it: the skill of an agent, the rights of its role, the schema and the template of an artifact kind.
- **Reuse proven patterns.** `--pattern` takes a challenge loop, a human gate, a state transition or a consultation. `saf build generate expert-bench` adds a bench of experts, IT jobs with their skills, that challenge every main artifact.
- **Rename or remove safely.** `saf build generate rename agent pm product-manager` and `saf build generate remove workflow legacy-intake` leave no actor, artifact or right pointing at nothing.
- **Start from a published organization.** `saf build generate --from-seed poesis-saf-agentic-organization@1.4.0` imports it as the starting point of yours, and records the seed and its version, so that a later version can be compared and merged when you choose.
- **Keep to a method.** `--conformance <method>` keeps a map from the method to the organization; when the method changes, `--dry-run` shows what is new, for you to generate and review.
- **Turn feedback into a change.** `saf build generate --from-feedback <pain-point>` writes the files of a change from a pain point recorded at [Run](../run/feedback.md).

## Options

| Option | What it does |
| --- | --- |
| `<kind> <name>` | The element to add: `agent`, `workflow`, `artifact-kind`, `skill`, `instruction`, `expert-bench`. |
| `--new` | Starts a new organization from its skeleton. |
| `--answers <file>` | Reads the answers of `--new` from a file, for a pipeline. |
| `--from <folder>` | Prepares your coding agent to draft the organization from the documents of this folder. |
| `--from-seed <plugin>@<version>` | Starts from a published organization, recorded as its seed. |
| `--from-feedback <pain-point>` | Generates the change a recorded pain point calls for. |
| `--layer <name>` | The layer of a new agent or workflow. |
| `--pattern <name>` | The pattern of a new workflow: `challenge-loop`, `human-gate`, `state-transition`, `consultation`. |
| `--conformance <method>` | Keeps the map from a method to the organization. |
| `rename`, `remove` | Rename or remove an element, and everything that points at it. |

## What you get

The files it wrote, each with what it is for, and the command to run next: `saf build validate`.

## Then

[Validate](validate.md) the organization.
