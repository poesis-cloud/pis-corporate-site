---
title: "Publish"
nav_order: 5
---

# Publish

`saf build publish` makes a packaged version available where its users get it: the Poesis SAF marketplace, or a marketplace of your own. SAF publishes; it does not deploy.

> Planned: this page describes the command ahead of its release, as the roadmap of the organization manager defines it. Its name and its options may still change.

```bash
saf build publish [options]
```

## What you can do with it

- **Publish in the Poesis SAF marketplace.** `--channel preview` or `--channel stable` opens the pull request of the marketplace with the version, its source and its checksum.
- **Publish where your team gets it.** `--marketplace <repository>` publishes in a marketplace Poesis does not run: an AI assistant vendor's, a partner's, your company's own. It is how a team publishes its own build of its organization, once it has changed it.
- **Prove where it comes from.** `--sign` signs the package and records its provenance: the commit it was built from, and who built it.
- **Share an organization of your own.** `--submit` sends it for review and listing in the Poesis SAF marketplace: its agents, skills and instructions are read as closely as code, since they are prompts, and its license and the marks it names are checked.
- **Publish from a pipeline.** On a tag, the same command publishes, and refuses a version already published.

## Options

| Option | What it does |
| --- | --- |
| `--channel <channel>` | `preview` or `stable`, in the Poesis SAF marketplace. |
| `--marketplace <repository>` | Another marketplace. |
| `--sign` | Signs the package and records its provenance. |
| `--submit` | Submits a new organization for review and listing. |
| `--notes <file>` | The release notes of the version. |

## What you get

The entry of the version in the marketplace, or the pull request that adds it, and the command your users run to install or update it.

## Then

[Integrate](../integrate/README.md) the organization into an environment.
