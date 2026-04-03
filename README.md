# /rampup

**Get productive in any codebase in minutes, not weeks.**

[![npm version](https://img.shields.io/npm/v/rampup-dev)](https://www.npmjs.com/package/rampup-dev)
[![license](https://img.shields.io/npm/l/rampup-dev)](./LICENSE)
[![Claude Code](https://img.shields.io/badge/Claude%20Code-skill-blueviolet)](https://claude.ai/code)

`/rampup` is a [Claude Code](https://claude.ai/code) skill that analyzes any software project and generates a comprehensive onboarding report — architecture diagrams, tech stack, core business flows, CI/CD setup, testing strategy, and more. All from a single command.

---

## Quick Start

```bash
npx rampup-dev          # Install (one-time setup)
```

Then open [Claude Code](https://claude.ai/code) in any project and say:

```
"Help me understand this project"
```

That's it. A full architecture report will be generated and saved to your project. [See a sample report →](./examples/sample-report.md)

> **Tip:** Use `/rampup quick` for a fast overview without diagrams.

---

## Table of Contents

- [The problem](#the-problem)
- [Why /rampup](#why-rampup)
  - [Productivity gains](#productivity-gains)
  - [Why trust it](#why-trust-it)
  - [Tested ecosystems](#tested-ecosystems)
  - [How is this different from CLAUDE.md?](#how-is-this-different-from-claudemd)
- [What it generates](#what-it-generates)
- [Example output](#example-output)
- [Installation](#installation)
- [Usage](#usage)
  - [Natural language (recommended)](#natural-language-recommended)
  - [Slash command](#slash-command)
- [Modes](#modes)
- [Updating your report](#updating-your-report)
- [Model & effort](#model--effort)
- [How it works](#how-it-works)
- [Configuration](#configuration)
- [Uninstall](#uninstall)
- [Contributing](#contributing)
- [License](#license)

---

## The problem

Every engineer knows the feeling: you clone a new repo, open the editor, and face thousands of files with no map. The README is outdated. The architecture doc was written two years ago by someone who left. The person who knows how the auth flow actually works is on vacation.

You end up spending your first week asking questions, reading code you don't fully understand yet, and slowly piecing together a mental model that a good diagram could have given you in five minutes.

**`/rampup` generates that diagram — and the full picture around it — automatically.**

---

## Why /rampup

### Productivity gains

- **Instant mental map** — instead of exploring folders for hours, you get the full architecture in one document with flow diagrams
- **Context before your first commit** — know the team's patterns, frameworks, and test strategy before writing a single line
- **Fewer interruptions to your team** — generic questions ("how is the project organized?", "what external services do we use?") are answered without depending on anyone
- **Documentation as a side effect** — the generated report doubles as an onboarding doc for future team members, and can be versioned alongside the code

### Why trust it

- **Zero npm dependencies** — no supply chain risk
- **No network requests** — all analysis is local, your code never leaves your machine
- **Read-only** — it never modifies any project file; it only writes the report where you choose
- **Multilingual** — generates reports in any language: Spanish, Portuguese, French, German, Japanese, and more. Just say `"en español"` or pass `--lang=XX`

If you install it at the project level, every team member who clones the repo gets `/rampup` automatically.

### Tested ecosystems

Works with any language or framework Claude Code can read. Battle-tested on:

**JavaScript / TypeScript** — Next.js, NestJS, Express, React, Vue, Angular, Astro
**Python** — Django, FastAPI, Flask, Celery
**Go** — Standard library, Gin, Echo, Chi
**Java / Kotlin** — Spring Boot, Android (Gradle)
**Ruby** — Rails, Sinatra
**Rust** — Actix, Axum
**C# / F#** — ASP.NET, .NET 8
**Elixir** — Phoenix
**PHP** — Laravel, Symfony
**Browser Extensions** — Chrome (Manifest V3), Firefox (WebExtensions), Safari Web Extensions
**IDE Extensions** — VS Code, JetBrains (IntelliJ, WebStorm, PyCharm)
**Design Systems** — Storybook, Style Dictionary, Tokens Studio

The [configuration system](./CONFIGURATION.md) lets you add custom patterns for any stack not listed here.

### How is this different from CLAUDE.md?

Your project may already have a `CLAUDE.md` — that's great, and `/rampup` doesn't replace it. They solve different problems:

|               | CLAUDE.md                                      | /rampup                                      |
| ------------- | ---------------------------------------------- | -------------------------------------------- |
| Purpose       | Tells Claude **how to behave** in this project | Tells the engineer **how the project works** |
| Content       | Rules, conventions, style guides, constraints  | Architecture, flows, stack, diagrams         |
| Written by    | The team, manually                             | Generated from the code, on demand           |
| Answers       | "What should I do here?"                       | "How does this work?"                        |
| Stays current | Only if the team updates it                    | Regenerate anytime for a fresh snapshot      |

`CLAUDE.md` is prescriptive — it defines how work should be done. `/rampup` is descriptive — it maps what actually exists. A new engineer needs both: understanding the system _and_ knowing the team's rules.

---

## What it generates

A structured Markdown report with 10 sections, saved wherever you choose:

| Section                   | What's inside                                                          |
| ------------------------- | ---------------------------------------------------------------------- |
| **Project Overview**      | Type, languages, framework, runtime, git remote                        |
| **Technology Stack**      | Core framework, DB/ORM, auth, testing, build tooling, infra            |
| **Architecture**          | Detected pattern (MVC, Clean, Hexagonal, etc.) + layer diagram         |
| **Folder Structure**      | Directory tree with descriptions of each key area                      |
| **External Services**     | Databases, APIs, caches, queues, storage — with config locations       |
| **Core Modules**          | Key services/modules with their responsibilities and dependencies      |
| **Core Flows & Diagrams** | Business flows traced from route to DB, with Mermaid sequence diagrams |
| **CI/CD & Deployment**    | Pipeline stages, environments, Docker configuration                    |
| **Testing Strategy**      | Test types, frameworks, coverage, mocking patterns                     |
| **Quick Reference**       | Key commands, key files, environment variables                         |

The skill uses **only local tools** — it reads your codebase directly, generates everything from what it finds, and never sends your code to any external service.

> **Typical timing:** Full analysis of a medium backend (~50k LOC) takes 3–5 minutes. Quick mode runs in under a minute. Large monorepos with deep tracing may take longer.

---

## Example output

Here's an excerpt from a report generated for a NestJS payments API:

> **See the full sample report →** [`examples/sample-report.md`](./examples/sample-report.md)

```markdown
## 1. Project Overview

| Field        | Value                        |
| ------------ | ---------------------------- |
| Project Type | Backend                      |
| Languages    | TypeScript 5.4               |
| Framework    | NestJS 10                    |
| Package Mgr  | pnpm                         |
| Runtime      | Node.js 20 LTS               |
| Repository   | github.com/acme/payments-api |

A RESTful API that handles payment processing, subscription management,
and billing for the ACME platform.

## 7. Core Flows & Use Cases

### 7.2 — Process Payment

**Trigger**: POST /payments/checkout
**Actors**: Client, PaymentController, PaymentService, OrderRepository, StripeClient
```

The full report includes architecture diagrams, module dependency maps, Mermaid sequence diagrams for every core flow, CI/CD pipeline breakdown, and more.

---

## Installation

### Option 1 — npx (recommended)

```bash
npx rampup-dev
```

Runs an interactive installer. Choose between personal (all your projects) or project (committed to a repo for your team).

**Non-interactive flags:**

```bash
npx rampup-dev --personal              # Install for all your projects
npx rampup-dev --project ./my-app      # Install into a specific project
npx rampup-dev --force                 # Skip overwrite prompt
npx rampup-dev --uninstall --personal  # Remove personal install
```

**Verify:** Open Claude Code in any project and run `/rampup quick` — you should see the analysis start within seconds.

---

### Option 2 — Bash installer

```bash
git clone https://github.com/lucasjuliancravero/rampup-dev.git
cd rampup-dev
bash rampup-install.sh
```

### Option 3 — Manual

Copy the skill files into your Claude config directory and append the trigger snippet:

```bash
# Personal install
cp -r ./skill ~/.claude/skills/rampup
cat ./skill/CLAUDE.md.snippet >> ~/.claude/CLAUDE.md

# Project install (commit to your repo)
cp -r ./skill .claude/skills/rampup
cat ./skill/CLAUDE.md.snippet >> .claude/CLAUDE.md
git add .claude && git commit -m "feat: add /rampup skill"
```

For detailed installation options, including team/project installs and manual setup, see [INSTALL.md](./INSTALL.md).

---

## Usage

### Natural language (recommended)

You don't need to know the slash command exists. Just describe what you need — Claude detects the intent and invokes `/rampup` automatically, passing your qualifiers as arguments:

```
"I'm new to this project, help me understand it"
"Give me an overview of the architecture"
"What does this codebase do and how is it structured?"
"Explain the auth flow to me"
"Haceme un onboarding de este proyecto"
"Soy nuevo en el equipo, necesito entender el proyecto"
"Haceme un onboarding en español"
"Solo necesito entender la arquitectura y los flujos principales"
"Give me a quick overview, skip the CI/CD and testing sections"
"Analyze this project, it's a .NET codebase"
"Haceme un onboarding rápido en español"
"Analyze this project in depth, trace every layer"
"Haceme un onboarding con máximo 5 diagramas"
"Give me a quick scan with few diagrams"
"Generate the onboarding report as an HTML page"
"Analyze this project and go straight to diagrams, no confirmation needed"
```

### Slash command

```
/rampup                                           Full analysis with flow diagrams
/rampup quick                                     Tech stack, structure, and quick reference only
/rampup no diagrams                               Full analysis without flow tracing
/rampup auth and payments                         Focus depth on auth and payments modules
/rampup en español                                Full analysis, report in Spanish
/rampup --lang=pt quick                           Quick mode, report in Portuguese
/rampup --sections=architecture,flows             Architecture and flows only
/rampup --skip-sections=cicd,testing              Full analysis, skip CI/CD and testing
/rampup --langs=cs,fs                             Analyze a C#/F# (.NET) project
/rampup --max-flows=12                            Discover up to 12 core flows (alias: --flows=12)
/rampup --format=html                             Generate report as an HTML page
/rampup --auto-confirm                            Skip flow confirmation step
```

---

## Modes

| Mode               | What's generated                                                                   | Best for                                                  |
| ------------------ | ---------------------------------------------------------------------------------- | --------------------------------------------------------- |
| **Full** (default) | All 10 sections + Mermaid sequence diagrams for core flows                         | First time on a project, onboarding a new teammate        |
| **Quick**          | overview, stack, architecture, folders, services, and reference only — no diagrams | Fast orientation, familiar stack                          |
| **No diagrams**    | All 10 sections, flow analysis skipped                                             | Large codebases where you want structure without the wait |

---

## Updating your report

The onboarding report is a **snapshot**, not a living document. It captures the state of your codebase at the moment it was generated. As the project evolves — new services, refactored modules, updated dependencies — the report becomes stale.

To refresh it, just run `/rampup` again. If the output file already exists, the skill will ask:

> "File already exists at `./ONBOARDING.md`. Overwrite? (yes/no/new path)"

Choose **yes** to replace it with a fresh analysis, or provide a **new path** to keep the previous version as a historical snapshot.

### When to regenerate

| Scenario | What to run |
| --- | --- |
| Refresh your mental model after weeks of heads-down work | `/rampup` or `"Regenerate the onboarding report"` |
| Quick check on architecture changes after a sprint | `/rampup quick` or `"Quick overview of how the project looks now"` |
| Focus on a specific area that changed | `/rampup auth` or `"Update the report, focus on the auth layer"` |
| Keep a versioned snapshot before a major refactor | `/rampup` → choose new path: `./docs/onboarding-2025-Q1.md` |
| Generate a fresh report in a different language for a new teammate | `"Regenerate the onboarding in Portuguese"` |

> **Tip:** If your team commits the report to the repo, regenerating it after major milestones keeps the onboarding doc current for future hires — with zero manual writing.

---

## Model & effort

`/rampup` inherits whatever model your Claude Code session is using. It works with any model, but deeper analysis benefits from a more capable one.

| Model      | Experience                                                                                  |
| ---------- | ------------------------------------------------------------------------------------------- |
| **Opus**   | Best results — deepest flow tracing, most accurate architecture detection, richest diagrams |
| **Sonnet** | Good results — covers most projects well, faster than Opus                                  |
| **Haiku**  | Basic results — quick overview works fine, deep mode may miss nuances                       |

**To use a specific model**, switch before invoking the skill:

```
/model opus
/rampup
```

The skill runs with `effort: high` for maximum reasoning depth. This is set in the skill frontmatter and does not need user configuration.

> **Upgrading from a previous version?** Earlier versions hardcoded `model: opus`, which could fail for users without Opus access. The skill now inherits your session model. To restore the previous behavior, see the [configuration guide](./CONFIGURATION.md#model-configuration).

---

## How it works

`/rampup` is a [Claude Code skill](https://claude.ai/code) — a Markdown prompt file that Claude loads and executes using its built-in tools. When invoked, it:

```mermaid
sequenceDiagram
    participant U as User
    participant S as /rampup Skill
    participant C as Codebase

    U->>S: /rampup [args]
    S->>C: Read config & parse arguments
    S->>C: Explore in parallel (manifests, structure, deps, CI)
    S-->>U: Detected: TypeScript · NestJS · Clean Arch
    S->>C: Discover & trace core business flows
    S-->>U: Confirm flows?
    U->>S: ok / remove 3 / add: reset
    S->>C: Trace confirmed flows through code layers
    S-->>S: Generate Mermaid diagrams
    S->>C: Write structured report
    S-->>U: Onboarding report saved to ./ONBOARDING.md
```

1. Reads `.claude/rampup.config.md` if present to load project-level defaults
2. Parses your request — mode, language, section filters, and focus area — from natural language or flags
3. Detects your project type, language, and framework from manifests and lockfiles
4. Matches your folder structure against known architecture patterns (MVC, Clean Architecture, Hexagonal, Feature-based, etc.)
5. Discovers external services by grepping for client libraries and reading Docker Compose files
6. Traces core business flows from route definitions, controller methods, and integration tests
7. Confirms the discovered flows with you before generating diagrams
8. Produces Mermaid diagrams traced from the actual code (default: 8 flows, up to 10 diagrams total including optional class and ER diagrams)
9. Assembles everything into a structured Markdown report in the configured language

The skill uses only the **Read, Grep, Glob, Bash, and Write** tools — it never calls external APIs, never modifies your project files, and never sends your code anywhere.

---

## Configuration

**Zero configuration required.** The skill works out of the box for most projects.

To customize the analysis for your team, create `.claude/rampup.config.md` and commit it — every teammate who clones the repo gets the same defaults:

```markdown
# /rampup Configuration

## language
es

## output-path
./docs/{project-name}-onboarding.md
```

Options are resolved in this order (higher wins):

```
Natural language in your request  →  CLI flags  →  .claude/rampup.config.md  →  Built-in defaults
```

**[Full configuration reference →](./CONFIGURATION.md)** — all 8 config keys, recipes, and per-invocation overrides.

---

## Uninstall

```bash
npx rampup-dev --uninstall --personal
# or
npx rampup-dev --uninstall --project ./my-app
```

This removes the skill directory and cleans the trigger snippet from your CLAUDE.md.

---

## Contributing

Issues and PRs are welcome. The skill definition lives in `skill/SKILL.md` — it's plain Markdown, no compilation needed.

---

## License

MIT — see [LICENSE](./LICENSE)
