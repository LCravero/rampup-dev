---
name: rampup
description: Use when joining a new engineering team, navigating an unfamiliar codebase, or needing a structured breakdown of a project's architecture, tech stack, services, CI/CD, testing strategy, and core flows.
effort: high
allowed-tools: Bash, Read, Grep, Glob, Write, AskUserQuestion
argument-hint: "[focus area] [mode] — e.g. 'auth and payments', 'quick', 'sin diagramas'. Run without arguments for full analysis."
---

Analyze the current project thoroughly and produce a comprehensive onboarding report that helps a Senior/Staff Software Engineer become productive as quickly as possible.

**Resilience principle:** If any exploration step produces empty results or a tool call fails, write `> Could not be determined from the codebase.` for the affected report section and continue to the next step. Never fabricate data. Never abort the entire analysis because one step failed.

## Step 0 — Validate project directory and configure analysis

Use the Read tool to load `references/config-parsing.md` (relative to this skill's directory). Store its content as `<config-rules>` — use it throughout this step for all parsing decisions.

**0a. Load config file:**

Use Glob to check for `.claude/rampup.config.md` (project-level) and for `~/.claude/rampup.config.md` (personal). If both exist, read both — project-level values take precedence over personal values for any key defined in both. If only one exists, read that one. Parse each `## heading` block as a config key following the Config Key Table in `<config-rules>`.

**0b. Parse arguments:**

Parse `$ARGUMENTS` (case-insensitive). Strip matched text after each detection.

Mode detection:
- Keywords `quick`, `rápido`, `overview`, `fast`, `--quick` → `<mode> = quick`
- Keywords `skip diagrams`, `sin diagramas`, `no diagrams`, `without diagrams`, `--skip-diagrams` → `<mode> = skip-diagrams`
- Keywords `deep`, `--deep`, `profundo`, `detailed`, `thorough`, `in depth`, `en profundidad`, `análisis profundo` → `<mode> = deep`. Deep mode sets `<max-flows>` to 12 (unless already overridden) and tracing depth to 6 layers. Strip these keywords after detection.
- Other text present after stripping mode keywords → `<mode> = full` (or keep `deep` if detected), store remaining text as `<focus-areas>` (e.g. "auth", "payments", "auth and payments"). `<focus-areas>` acts as a topic filter: flows, files, and modules related to these terms are ranked higher throughout the analysis.
- Empty `$ARGUMENTS` → `<mode> = full`, `<focus-areas>` empty

Apply all Config Override Rules from `<config-rules>` to resolve each `<cfg-*>` variable into its final runtime value: `<report-language>`, `<active-sections>`, `<file-extensions>`, `<max-flows>`, `<output-format>`, `<auto-confirm>`.

**0c. Validate project:**

Run a single bash call that checks `git rev-parse --is-inside-work-tree` and `git remote get-url origin`, and lists standard manifest files (package.json, Cargo.toml, go.mod, pyproject.toml, setup.py, pom.xml, build.gradle, Gemfile, composer.json, mix.exs, CMakeLists.txt, Makefile, plugin.xml, .storybook/main.js, .storybook/main.ts, .storybook/main.cjs, .storybook/main.mjs, *.csproj, *.sln, Package.swift, pubspec.yaml, deno.json, deno.jsonc). Suppress errors with `2>/dev/null`.

- If not a git repo and no manifest file listed → inform the user: "This does not appear to be a software project directory. Navigate to a project root and re-run /rampup." and abort.
- If git repo, store the remote URL as `<git-remote>` (empty string if none).

**0d. Detect monorepo** — use tools, not bash grep:

Use Grep (files_with_matches, path `.`, glob `package.json`) for pattern `"workspaces"\s*:`.
Use Glob to check for: `lerna.json`, `nx.json`, `pnpm-workspace.yaml`, `rush.json`.
Use Glob for `**/go.mod` with head_limit 5 — multiple hits indicates a Go monorepo.

If any indicator found, use AskUserQuestion:
> "This appears to be a monorepo. Which package or service should I analyze? (Provide the path, e.g. `packages/api` or `services/auth`)"

Store the answer as `<analysis-root>`. If not a monorepo, use `.`.

**0e. Determine output path:**

If `<cfg-output-path>` is set, resolve it (substitute `{project-name}` with the project directory name). Otherwise use a smart default: `./ONBOARDING.md` (markdown) or `./ONBOARDING.html` (html).

Validate the path:
- If it starts with `/etc/`, `/usr/`, `/bin/`, `/sbin/`, `/System/` → refuse and ask for a different path.
- If it already exists: use AskUserQuestion: "File already exists at `<output-path>`. Overwrite? (yes/no/new path)" — if "no", ask for a new path; if a new path is provided, use it.

If the parent directory of `<output-path>` does not exist, create it with `mkdir -p <parent-dir>` before writing the report.

Store as `<output-path>`.

---

## Step 1 — Gather project foundation (run in parallel)

Print: `Analyzing project foundation...`

Run the following explorations simultaneously:

**1a. Folder structure:**

Run `find` from `<analysis-root>` at max depth `3` for directories, excluding all directories listed in `<exclude-dirs>`. Sort the output.

**1b. Manifests, lockfiles, and runtime versions:**

Check for the standard manifest files (package.json, Cargo.toml, go.mod, pyproject.toml, setup.py, pom.xml, build.gradle, Gemfile, composer.json, mix.exs) and version files (.node-version, .nvmrc, .python-version, .tool-versions) under `<analysis-root>`.

Read whatever manifest and version files exist to extract dependencies, project description, and runtime versions.

**1c. README and documentation:**

Use Glob to find `<analysis-root>/README*`, `<analysis-root>/CONTRIBUTING*`, `<analysis-root>/ARCHITECTURE*`, `<analysis-root>/docs/**`. Read the primary README. If `docs/` exists, list its contents.

**1d. Configuration files:**

Use Glob to find these patterns under `<analysis-root>`:
- Build/bundler: `*config*`, `tsconfig*`, `.babelrc`
- CI: `.github/workflows/*`, `.gitlab-ci.yml`, `Jenkinsfile`, `.circleci/*`, `bitbucket-pipelines.yml`
- Infrastructure: `Dockerfile*`, `docker-compose*`, `terraform/**`, `k8s/**`, `helm/**`
- Other: `Makefile`, `Procfile`, `serverless.*`, `.env.example`, `.env.sample`

Read `.env.example` or `.env.sample` if present. Do NOT read `.env`.

After Step 1 completes, print a brief summary: `Found N directories, N manifest/config files, N CI pipelines.`

---

## Step 2 — Determine project type and tech stack

Using data from Step 1, determine and store:

- `<project-type>`: Frontend / Backend / Fullstack / Library / CLI tool / Mobile app / Infrastructure / Browser Extension / IDE Extension / Design System / Monorepo
- `<primary-languages>`: from manifest and file extensions
- `<frameworks>`: from dependencies (Next.js, Express, NestJS, Django, FastAPI, Spring Boot, Rails, Phoenix, etc.)
- `<package-manager>`: from lockfile type (npm, yarn, pnpm, pip, cargo, go modules, maven, bundler, hex)
- `<runtime-versions>`: from version files found in Step 1b

Use the Read tool to load `references/architecture-patterns.md` (relative to this skill's directory) and store its content as `<arch-patterns-ref>`. Cross-reference the detected framework and folder structure with `<arch-patterns-ref>` to classify the project architecture. **Do NOT read this file again in later steps — reuse `<arch-patterns-ref>`.**

**Specialization pass — override `<project-type>` when these strong signals are present (check in order, first match wins):**

1. **Browser Extension**: If `manifest.json` exists at `<analysis-root>`, read it (it may also exist for PWAs — only override if it contains `manifest_version` as a top-level key, AND at least one of: `content_scripts`, `background`, `action`, `browser_action`). Override `<project-type>` to `Browser Extension`.

2. **IDE Extension**: If `package.json` contains a `"contributes"` top-level key AND an `"engines"` key with a `"vscode"` field — override to `IDE Extension`. If `plugin.xml` was found in Step 0, override to `IDE Extension` (JetBrains).

3. **Design System**: If `.storybook/` directory exists at `<analysis-root>` AND the project has no app entry point (no `pages/`, no server route registration in a main entry file) AND has ≥ 5 `.stories.*` files — override to `Design System`.

If none match, keep the initial `<project-type>` classification from the general pass.

Print: `Detected: <project-type> · <primary-languages> · <frameworks> · <architecture pattern>.`

**If `<mode> = quick`:** Print `Quick mode active — skipping deep exploration and diagrams.` and skip directly to Step 6. In this mode, `<active-sections>` is set to `<quick-sections>` unless already overridden by CLI/natural language. Note: sections architecture, services, and modules will be populated from Steps 1-2 data only and may be partial.

---

## Step 3 — Deep parallel exploration (4 independent tracks)

Print: `Running deep codebase exploration (4 parallel tracks)...`

Run all four tracks simultaneously — batch Glob, Grep, and Read tool calls from all tracks into as few responses as possible to maximize parallelism:

### Track 3a — Architecture patterns

Use Glob to discover structural files:
- Entry points: `**/main.{ts,js,py,go,rs,java,rb,ex}`, `**/app.{ts,js,py}`, `**/index.{ts,js}`, `**/server.{ts,js,py,go}`
- Controllers/Handlers: `**/controller*`, `**/handler*`, `**/resolver*`, `**/route*`
- Services/Use cases: `**/service*`, `**/usecase*`, `**/use-case*`, `**/use_case*`, `**/interactor*`
- Repositories/DAOs: `**/repository*`, `**/repo*`, `**/dao*`, `**/store*`
- Models/Entities: `**/model*`, `**/entity*`, `**/schema*`, `**/domain*`
- Ports/Adapters: `**/port*`, `**/adapter*`, `**/driven*`, `**/driving*`
- Events: `**/event*`, `**/listener*`, `**/subscriber*`, `**/dispatcher*`
- Commands/Queries (CQRS): `**/command*`, `**/query*`
- Browser extension contexts: `**/background.{ts,js}`, `**/background/**`, `**/content.{ts,js}`, `**/content-script*`, `**/content/**`, `**/popup.{html,ts,tsx,js,jsx}`, `**/popup/**`, `**/options.{html,ts,tsx,js,jsx}`, `**/options/**`, `**/inject*`, `**/page-script*`
- IDE extension (VS Code): `**/extension.{ts,js}`, `**/commands/**`, `**/providers/**`, `**/webview*/**`, `**/panel*/**`, `**/language*/**`, `**/syntax/**`
- IDE extension (JetBrains): `**/META-INF/plugin.xml`, `**/actions/**`, `**/toolwindow*/**`, `**/tool-window*/**`
- Design system: `**/*.stories.{ts,tsx,js,jsx,mdx}`, `**/.storybook/**`, `**/tokens/**`, `**/design-tokens/**`, `**/theme/**`, `**/themes/**`, `**/primitives/**`, `**/atoms/**`, `**/molecules/**`, `**/organisms/**`

Read 2-3 representative files from each discovered layer (skip layers with no files). If `<focus-areas>` is non-empty, prefer files whose paths or names contain any of the focus-area terms.

Use `<arch-patterns-ref>` (loaded in Step 2) to match the discovered indicators to a named architecture pattern — do NOT read the file again.

### Track 3b — External dependencies and services

Use the Grep tool for each category (run in parallel, `files_with_matches` mode, glob `*.{<file-extensions>}`, `head_limit` 20, path `<analysis-root>`):

| Category | Pattern |
|---|---|
| HTTP clients | `fetch|axios|HttpClient|requests\.|http\.Get|reqwest|\bgot\b|superagent` |
| Databases | `mongoose|prisma|typeorm|sequelize|sqlalchemy|gorm|diesel|knex|\bpg\b|mysql|redis|MongoDB|supabase|drizzle` |
| Message queues | `amqp|rabbitmq|kafka|\bbull\b|celery|sidekiq|\bSQS\b|pubsub|\bNATS\b|\bnsq\b` |
| Cloud services | `\bAWS\b|\bS3\b|Lambda|\bGCP\b|BigQuery|Azure|firebase|cloudinary|sendgrid|twilio` |
| Feature flags | `launchdarkly|unleash|flagsmith|posthog|statsig` |
| Observability | `datadog|sentry|opentelemetry|newrelic|honeycomb|grafana|prometheus` |
| Browser APIs | `chrome\.runtime|chrome\.tabs|chrome\.storage|chrome\.scripting|chrome\.action|browser\.runtime|browser\.tabs|browser\.storage` |
| VS Code API | `vscode\.commands|vscode\.window|vscode\.workspace|vscode\.languages|vscode\.extensions|vscode\.Uri` |
| JetBrains API | `AnAction|ToolWindowFactory|PersistentStateComponent|ServiceManager|ProjectComponent` |
| Design tokens | `style-dictionary|design-tokens|@tokens-studio|vanilla-extract|createTheme|ThemeProvider|styled-components|@emotion` |

Also read `docker-compose*` files (best source for service topology) and `.env.example` / `.env.sample` for service endpoint variables.

### Track 3c — CI/CD and testing

**CI/CD:**
Read all CI config files found in Step 1d. Identify: stages, triggers (push/PR/tag/schedule), deployment targets, environment names.

**Testing:**

1. Check for test config files: jest.config.*, vitest.config.*, pytest.ini, setup.cfg, .pytest.ini, cypress.config.*, playwright.config.*, .nycrc, .coveragerc, karma.conf.*
2. Count test files matching `*.test.*`, `*.spec.*`, `test_*.py`, `*_test.go` under `<analysis-root>`, excluding `<exclude-dirs>`.
3. Find test directories (test, tests, __tests__, spec, e2e, cypress, playwright) at max depth `3` + 1 under `<analysis-root>`, excluding `<exclude-dirs>`.

Read test config files. Read 2-3 test files at different levels (unit, integration, e2e) to understand testing patterns and conventions.

**Package scripts:**
If `package.json` exists, grep for scripts that run tests, lint, build, or deploy.
If `Makefile` exists, read its targets.

### Track 3d — Core flows discovery (multi-signal approach)

Use all five signals simultaneously:

**Signal 1 — Route definitions:**

Use Grep (content mode, glob `*.{<file-extensions>}`, head_limit 60) to search for route patterns in `<analysis-root>/src`, `<analysis-root>/app`, `<analysis-root>/routes`, `<analysis-root>/api`. Adapt the pattern to the detected framework — the built-in pattern covers Express, NestJS, FastAPI, Django, Spring, Flask, and Rails:
- Pattern: `router\.(get|post|put|patch|delete)|app\.(get|post|put|patch|delete)|@Get|@Post|@Put|@Delete|@Patch|path\(`

For file-based routing (Next.js, Nuxt, etc.), use Glob: `<analysis-root>/**/pages/**/*.{ts,tsx,js,jsx}`, `<analysis-root>/**/app/**/page.{ts,tsx,js,jsx}`

**Signal 2 — Controller/handler method names:**
For each controller/handler file found in Track 3a, read it and extract public method names and their route decorators/comments.

**Signal 3 — Integration and E2E test descriptions:**

Use Grep (content mode, glob `*.{<file-extensions>}`, head_limit 40, path `<analysis-root>`) with pattern: `describe\(|it\(|test\(|def test_|func Test`

From the results, filter lines containing business keywords: `should`, `when`, `given`, `flow`, `scenario`, `checkout`, `register`, `login`, `pay`, `order`, `create`, `submit`, `upload`, `send`.

**Signal 4 — Documentation:**
Search README and any docs files for sections that describe user flows, API endpoints, or business processes.

**Signal 5 — Entry point module registration:**
Read the main entry point file (app.ts, main.py, server.go, etc.) to see what modules, routes, and middlewares are registered.

**Signal 6 — Extension and design system entry points** *(only when `<project-type>` is `Browser Extension`, `IDE Extension`, or `Design System`)*:

For Browser Extensions — use Grep (content mode, glob `*.{<file-extensions>}`, path `<analysis-root>`) with pattern:
`chrome\.runtime\.onMessage|chrome\.runtime\.onConnect|chrome\.runtime\.sendMessage|browser\.runtime\.onMessage|chrome\.tabs\.onUpdated|chrome\.action\.onClicked`

For IDE Extensions (VS Code) — use Grep with pattern:
`vscode\.commands\.registerCommand|vscode\.commands\.registerTextEditorCommand|vscode\.languages\.register|vscode\.window\.registerTreeDataProvider`

For IDE Extensions (JetBrains) — look for `<action id=` entries in `plugin.xml` and Java/Kotlin classes extending `AnAction`.

For Design Systems — use Glob to find all `*.stories.*` files; each story file represents a component entry point. Group by component name to produce flows like "Button variants", "Form layout", "Navigation patterns".

Use findings from Signal 6 as the primary flow source when `<project-type>` is one of the extension/design system types (HTTP routes from Signal 1 will be absent or minimal).

**Synthesize**: Compile a ranked list of core flows. Rank by corroboration count (more signals = higher rank). If `<focus-areas>` is non-empty, boost the rank of flows whose name, route, or entry point contains any of the focus-area terms — these should appear first regardless of corroboration count. Select top `<max-flows>` (default 8, 12 in deep mode). Each flow should have:
- A human-readable name (e.g., "User Registration", "Order Checkout")
- The entry point (route + HTTP method, or event type)
- The actors involved (inferred from method chain)

After Step 3 completes, print: `Deep exploration complete: N source files read, N external services found, N routes discovered, N test files.`

---

## Step 4 — Confirm flows with the user

If `<mode> = skip-diagrams`, skip this step and Step 5 entirely. Note in the report that diagrams were omitted.

**If `<auto-confirm>` is true:** Print the discovered flow list and proceed directly to Step 5 without asking.

**Otherwise**, print: `Flow discovery complete. Awaiting confirmation...`

Use AskUserQuestion:

```
I identified the following core flows/use cases:

1. User Registration — POST /auth/register
2. Authentication (Login) — POST /auth/login
3. Create Order — POST /orders
...

Should I generate Mermaid diagrams for all of these?
  • "ok"/"yes" — proceed as-is  • "remove N,M" — drop those  • "only N,M" — keep only those
  • "skip diagrams" — skip generation  • Custom text — add a flow (e.g. "add: password reset")
```

Parse the response (be flexible with natural language variants):
- "ok" / "yes" / "all" / "sí" / "dale" → proceed unchanged
- "remove N, M" / "remove N and M" / "quitar N y M" / "drop N, M" → drop those items
- "only N, M" / "only N and M" / "solo N y M" / "keep N, M" → keep only those
- Custom text with "add" / "agregar" → append a new flow entry (e.g. "add: password reset")
- "skip diagrams" / "sin diagramas" → set `<mode> = skip-diagrams`, skip Step 5

---

## Step 5 — Generate Mermaid diagrams for each confirmed flow

Print: `Generating diagrams for N flows...`

For each confirmed flow, trace through the **actual code** to build accurate diagrams. Do NOT use generic templates.

**Tracing protocol for each flow:**

1. Read the route handler / controller method that is the entry point
2. Identify every function/method it calls on other services, repositories, or external clients
3. Read those called functions (one level deeper)
4. Continue until you reach database queries, external HTTP calls, or message queue publishes — stop here
5. Maximum depth: 4 layers from the entry point (6 in deep mode)
6. Maximum files per flow: 8 (to preserve context window). If a call chain branches wider than this, trace only the primary path and note the skipped branches as comments in the diagram.
7. If a file cannot be read (not found, minified, binary), note it and continue with available information

**Choose the most appropriate diagram type for each flow:**
- Use a **sequence diagram** (`sequenceDiagram`) for linear request/response flows with clear actor handoffs
- Use a **flowchart** (`flowchart TD`) for flows with significant branching, validation steps, or state transitions
- After all flow diagrams: add one **class diagram** (`classDiagram`) if the codebase has clear class hierarchies with meaningful inheritance or composition; add one **ER diagram** (`erDiagram`) if entity/model files with defined relationships are present. Skip these if not warranted.

Do NOT include: utility/helper calls, framework internals, constructor/DI setup.

**Maximum**: 10 diagrams total. If more flows are confirmed than this allows, generate sequence diagrams only.

Use the Read tool to load `references/mermaid-patterns.md` (relative to this skill's directory) for correct syntax before writing any diagram.

---

## Step 6 — Identify core services and modules

Print: `Synthesizing module map...`

Using all data gathered so far, compile the list of core services/modules:

| Name | Location | Responsibility | Key Dependencies | Key Dependents |
|------|----------|----------------|-----------------|----------------|
| ... | ... | ... | ... | ... |

Keep this to the top 15 most important modules. Focus on business logic, not infrastructure/config modules.

In quick mode: read the main entry point file (app.ts, main.py, server.go, etc.) identified in Step 2 and extract its imports/registrations to discover module names and their paths. Combine with folder structure from Step 1 to populate this table. The result may be partial compared to full mode — note this at the end of the section.

---

## Step 7 — Assemble and write the report

Print: `Assembling report...`

Use the Read tool to load `references/report-template.md` (relative to this skill's directory). Use it as-is.

**Data-to-template mapping:**

| Template field | Source |
|---|---|
| `{project-name}` | Directory name of `<analysis-root>` |
| `{date}` | Current date |
| Section 1 table rows | `<project-type>`, `<primary-languages>`, `<frameworks>`, `<package-manager>`, `<runtime-versions>`, `<git-remote>`, `<analysis-root>` (Steps 0–2) |
| Section 1 summary paragraph | README or manifest description (Step 1c) |
| Section 2 categories | Dependencies from manifest (Step 1b) + framework detection (Step 2) |
| Section 3 pattern + diagram | `<arch-patterns-ref>` match (Step 2) + Track 3a layer data |
| Section 4 tree + table | Folder structure output (Step 1a) |
| Section 5 service table | Track 3b Grep results + docker-compose + .env.example |
| Section 6 module table + diagram | Step 6 module map |
| Section 7 flow blocks + diagrams | Step 4 confirmed flows + Step 5 Mermaid diagrams |
| Section 8 pipeline + environments | Track 3c CI/CD data |
| Section 9 framework table + patterns | Track 3c testing data |
| Section 10 commands + files + env vars | Package scripts, Makefile targets (Track 3c), .env.example vars (Step 1d) |

Replace all `{e.g., ...}` placeholders in the template with actual discovered data, not the example text.

Assemble the complete report using all gathered data. Generate sections in this order: overview → stack → architecture → folders → services → modules → flows → cicd → testing → reference. Include only sections in `<active-sections>`. Use the section-names table from `<config-rules>` to map short names to `## N. Title` headings. Fill in every included section. For sections where information could not be determined, write: `> Could not be determined from the codebase.`

**Quick mode partial data note:** If `<mode> = quick`, sections architecture, services, and modules are populated from Steps 1-2 data only. Append to each of these sections: `> Quick mode — run /rampup for full analysis with deep exploration.`

Track which sections contain "Could not be determined" — store those section names as `<partial-sections>`.

For sections not in `<active-sections>`, write: `> Skipped — run /rampup for full analysis.`

**Language:** If `<report-language>` is not `en`, write the report in the configured language. Keep these in English regardless: code identifiers, file paths, variable names, package names, CLI commands, and Mermaid diagram syntax (participant names, labels, node text). Translate everything else: section headings, table column headers, prose descriptions, summary paragraphs, and all user-facing labels.

If `<output-format>` is `markdown`: write the assembled Markdown report to `<output-path>`.

If `<output-format>` is `html`: use the Read tool to load `references/html-template.html` (relative to this skill's directory). Convert the assembled Markdown to HTML and inject it into the template:
- Replace `{TITLE}` with the project name
- Replace `{BODY}` with the Markdown content converted to HTML
- Replace every fenced ` ```mermaid ... ``` ` block with `<pre class="mermaid">...</pre>` so diagrams render automatically in a browser
- Preserve all other Markdown structure converted to equivalent HTML (headings, tables, lists, code blocks, blockquotes)
Write the resulting HTML to `<output-path>`.

---

## Step 8 — Final summary

```
Onboarding report saved to <output-path>

Sections (in report order):
  1. Project Overview       [✓ | ⚠ partial | — skipped]
  2. Technology Stack       [✓ | ⚠ partial | — skipped]
  3. Architecture           [✓ | ⚠ partial | — skipped]
  4. Folder Structure       [✓ | ⚠ partial | — skipped]
  5. External Services      [✓ | ⚠ partial | — skipped]
  6. Core Modules           [✓ | ⚠ partial | — skipped]
  7. Core Flows & Diagrams  [✓ | ⚠ partial | — skipped]  (N flows, N diagrams)
  8. CI/CD & Deployment     [✓ | ⚠ partial | — skipped]
  9. Testing Strategy       [✓ | ⚠ partial | — skipped]
  10. Quick Reference       [✓ | ⚠ partial | — skipped]
```

Show `✓` for fully populated sections, `⚠ partial` for sections with "Could not be determined", `— skipped` for sections omitted via `<active-sections>`.

If `<output-format>` is `markdown`:
```
Open the file in a Markdown viewer for best readability.
Mermaid diagrams can be previewed at:
  • mermaid.live
  • VS Code: "Markdown Preview Mermaid Support" extension
```

If `<output-format>` is `html`:
```
Open the file in a browser — Mermaid diagrams render automatically.
```

---

## Constraints

**Safety — never violate these:**
- **Never read `.env` files** — only `.env.example` and `.env.sample`
- **Never output actual secret values or credentials** — reference environment variable names only (e.g. `DATABASE_URL`, not its value)
- Never modify any project file — this skill is strictly read-only
- Never fabricate information — write "Could not be determined" rather than guessing

**Tool usage:**
- Prefer Grep and Glob over bash `rg`/`grep`/`find` — they handle permissions correctly and are always available
- Never render Mermaid diagrams inline — output only as fenced ` ```mermaid ` code blocks
- **Never read `architecture-patterns.md` more than once** — load in Step 2, store as `<arch-patterns-ref>`, reuse throughout

**Accepted CLI flags:** `--quick`, `--skip-diagrams`, `--auto-confirm`, `--lang`, `--sections`, `--skip-sections`, `--langs`, `--max-flows`, `--flows`, `--format`

**Config file precedence:** `.claude/rampup.config.md` sets defaults — CLI flags and natural language in `$ARGUMENTS` override them.
