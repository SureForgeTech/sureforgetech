# SureForgeTech

**Tools for software builders.**

SureForgeTech builds practical software for the people who make, ship, secure, and operate software. The SureForge product family includes developer utilities, coding-agent tools, compliance automation, planning tools, and application platforms across desktop apps, command-line tools, editor extensions, Jira apps, and deployable server software.

- Website: [sureforgetech.com](https://sureforgetech.com)
- Product family: [SureForge products](https://sureforgetech.com/#products)
- GitHub: [github.com/SureForgeTech](https://github.com/SureForgeTech)
- Documentation: [sureforgetech.com/docs](https://sureforgetech.com/docs/)
- Support: [sureforgetech.com/support](https://sureforgetech.com/support/)

## Product family

| Product | What it does | Current status |
| --- | --- | --- |
| [SureForge Agent](https://sureforgetech.com/products/sureforge/) | AI coding-agent CLI. Your own Claude Code or Codex writes a change, your check runs, and a second session reviews it before a pull request opens. It never merges code. | Public preview · macOS 13.5+ (Apple silicon) · Unsigned, no sandbox |
| [SureForge Studio](https://sureforgetech.com/products/studio/) | Multi-repository agent workstation for coordinating coding-agent sessions, execution, audit trails, stop/resume, and exportable work records. | Early development · Proprietary · No public download |
| [SureForge Gateway](https://sureforgetech.com/products/gateway/) | Local AI for government contractors with token tracking and limits by user and contract. | Forthcoming pilot · Targeting early 2027, subject to change |
| [SureForge Policy](https://sureforgetech.com/products/policyforge/) | Security and compliance automation for cloud environments that aggregates existing security-tool evidence and prepares control findings and assessment artifacts. | Proprietary |
| [SureForge Trellis](https://sureforgetech.com/products/trellisforge/) | Jira Cloud app for editable work hierarchies, planning, saved views, and reporting, working through each person's own Jira permissions. | Product information in development |
| [SureForge Capture (BugNarrator)](https://sureforgetech.com/products/bugnarrator/) | Local-first macOS narrated-testing app with searchable transcripts, screenshot timelines, and bug extraction. | Apache-2.0 · Free · macOS 14+ (Apple silicon) |
| [SureForge Terminal](https://sureforgetech.com/products/terminal-workspace/) | Native macOS SSH client with SFTP, key and host trust management, snippets, and port forwarding. | Apache-2.0 · Free · macOS 13+ (Apple silicon) |
| [SureForge FM Data API](https://sureforgetech.com/products/sureforge-fm-data-api/) | Apache-2.0-licensed VS Code extension for connecting to FileMaker, building web portals from templates and publishing them, plus Data API records, schema and batch work. | Apache-2.0 · Free and open source |
| [SureForge FM Snippets](https://sureforgetech.com/products/sureforge-fm-alfred/) | Apache-2.0-licensed Alfred snippets for FileMaker development on macOS. Requires Alfred Powerpack. | Apache-2.0 · Free |
| [SureForge CFR](https://github.com/SureForgeTech/sureforge-cfr) | Local search of the U.S. Code of Federal Regulations over MCP, CLI, and HTTP. | Apache-2.0 · Free · Node.js or Docker |
| [SureForge Zendesk](https://github.com/SureForgeTech/sureforge-zendesk) | OAuth-only MCP connector for Zendesk Support. Unofficial. | Apache-2.0 · Free · Node.js |
| [SureForge 1min](https://github.com/SureForgeTech/sureforge-1min) | OpenAI-compatible gateway for 1min.ai. Unofficial. | Apache-2.0 · Free · Python or Docker |
| [SureForge Flow](https://sureforgetech.com/products/flowforge/) | Multi-tenant application platform with control/runtime planes, tenant metadata, deployment management, and SSO support. | In development |

Product names may evolve. References to third-party products identify compatibility only and do not imply affiliation. Product capabilities and availability are described according to their current maturity.

## This repository

This repository contains the corporate website and product portfolio. It is a lightweight Astro site with Astro Starlight documentation, deployed as a static site on Cloudflare Pages. The homepage uses the selected jade and steel identity, product panels, purpose-based product discovery, and accessible product details. Product pages and documentation will grow as release information is ready.

[Project memory](docs/project-memory.md) records the selected branding, product names, deployment setup, launch learnings, and open items for future work.

### Local development

Requires Node.js 22 or newer and pnpm 10.12.1.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Build the static site with:

```sh
pnpm build
```

The generated site is in `dist/`. Pushes to `main` build and validate the site. Publishing to the Cloudflare Pages project `sureforgetech` at `https://sureforgetech.com` then waits for a maintainer's approval. Pull requests run validation only. See [deployment instructions](docs/deployment.md) for publishing and rollback. Only the generated `dist/` files are uploaded; design explorations and source files are not part of the deployed artifact.

## Contributing

This repository is the company website and product portfolio. For corrections to public product descriptions, open an issue with the proposed change and supporting public reference. Do not submit credentials, customer data, proprietary implementation details, or security-sensitive information.

## Legal and status notes

Privacy, terms, and security pages on the site are clearly marked as unpublished placeholders, not policies or statements. This README makes no assertion about corporate formation or trademark registration. Product and third-party names are used descriptively; no affiliation with Apple, Atlassian, Claris, or other vendors is implied.
