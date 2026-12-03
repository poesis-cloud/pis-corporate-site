---
title: "Contextualize"
nav_order: 1
---

# Contextualize

`saf integrate contextualize` registers the context tools of an organization, the folder of its artifact files, your tracker, your code host: together, they are its workspace. It also sets up the folder of artifact files for you and your team.

> Planned: this page describes the command ahead of its release, as the roadmap of the organization manager defines it. Its name and its options may still change.

```bash
saf integrate contextualize <command> [options]
```

## What you can do with it

- **See where your environment plugs in.** `saf integrate contextualize needs` lists every context need the steps declare, work items, source code, architecture knowledge, and the tool that supplies each, or none yet.
- **Register a tool.** `saf integrate contextualize add backlog --mcp-server jira --scope site=acme --scope project=PAY --needs work-items` registers your tracker for the steps that need work items: the part of it that belongs to the workspace, the kinds of resources it holds, its calls that write, and where its credential is found, never the credential itself. For an MCP server, the command reads the list of its tools and proposes its writes, each with the schema of what is sent; a registration can also come whole from a file, with `--from`.
- **Register a folder.** `saf integrate contextualize add documents --folder ./artifacts` registers a folder of files, with Git under it, like any other tool: the kinds of artifacts it holds, and where.
- **Say which writes can be undone.** For each call that writes, the registration says whether the tool can undo it. When a step does not pass, the harness tells the adapter of the tool, which undoes what it can; a write it cannot undo stays, the step is shown as not passed, and the write is listed by [`saf run observe`](../run/observe.md).
- **Keep it tidy.** `list`, `edit` and `remove` change the registry only; the organization does not change. A registration that does not resolve, a need, a step, a skill, an artifact kind, is refused.
- **Set up the folder of artifact files.** `workspace create` makes it a repository of its own, apart from code, imports the organization as its starting point, and writes the settings that propose the plugin to whoever opens it; `workspace share --remote <url>` pushes it.
- **Check the artifacts on each change.** A pipeline runs the checks of the harness on every artifact of the folder, on each pull request, and a hook can warn before a commit.
- **Bring your team in.** A member joins from the folder itself, fork, clone, open, or with `workspace join <url>`; `workspace status` says what is missing, if anything.

## Options

| Option | What it does |
| --- | --- |
| `add <slug>` | Registers a tool under this name, and asks for what the options do not give. |
| `--from <file>` | Reads a whole registration from a file. |
| `--folder <path>` | A folder of files the agents read and write. |
| `--mcp-server <name>` | An MCP server whose tools the agents use. |
| `--scope <key>=<value>` | The part of the tool that belongs to the workspace: a site, a project, a repository. |
| `--resource <kind>` | A kind of resource the tool holds: an artifact kind of the organization. |
| `--needs <need>` | The context needs the tool supplies. |
| `--adapter <program>` | The program the harness reads the tool with, for its conditions, and tells the verdict of a step. |
| `--credential-env <variable>` | The environment variable that holds the credential on each machine. |
| `--skill <slug>`, `--instruction <slug>` | The skills and instructions agents receive with the tool. |
| `--step <workflow>/<step>` | Gives the tool to one step directly: the exception. |
| `list`, `needs`, `edit <slug>`, `remove <slug>` | Read and change the registry. |
| `workspace create`, `share`, `join`, `status` | Set up the folder of artifact files, share it, join it, check it. |

## What you get

The registry of the organization: its context tools, each with what it holds and what the organization does with it, together its workspace; and a folder of artifact files your team can join.

## Then

[Cognify](cognify.md): rate your intelligence models.
