---
title: "Package"
nav_order: 4
---

# Package

`saf build package` makes one plugin for each AI assistant your organization targets, carrying everything else of SAF: your users install nothing else.

> Planned: this page describes the command ahead of its release, as the roadmap of the organization manager defines it. Its name and its options may still change.

```bash
saf build package [options]
```

## What you can do with it

- **Ship one plugin.** It carries your organization, the harness, the adapter of the AI assistant and the organization manager, at the versions it pins and records in the package.
- **Describe the organization once.** Its manifest holds its name, its version, its license, the AI assistants it targets and the versions of the harness it accepts; every package comes from that one source.
- **Target one assistant, or all.** `--assistant github-copilot` builds one package; by default, one for each AI assistant the manifest names. A new assistant is a new adapter, with no change to your organization.
- **Trust what you ship.** A version that differs from the manifest's is refused, and the same source gives the same bytes: `--verify` builds again and compares.
- **Try it before you publish.** `--install` installs the package in your own AI assistant.

## Options

| Option | What it does |
| --- | --- |
| `--assistant <assistant>` | Builds the package of one AI assistant. |
| `--version <version>` | The version to package; refused when it differs from the manifest. |
| `--output <folder>` | Where the packages go; by default, `dist/`. |
| `--verify` | Builds again and checks that the bytes are the same. |
| `--install` | Installs the package in your own AI assistant. |

## What you get

One package for each AI assistant, with its checksum and the versions it carries.

## Then

[Publish](publish.md) the organization.
