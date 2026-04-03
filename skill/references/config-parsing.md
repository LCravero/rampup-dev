# Configuration Parsing Rules

This file is loaded by SKILL.md Step 0. It defines the 8 supported config keys, section names, parsing rules, and CLI/NL override rules. Load it once and reuse throughout Step 0.

---

## Config Key Table

Initialize these variables. Config file values are defaults — CLI flags and natural language in `$ARGUMENTS` override them.

| Config key | Variable | Default |
|---|---|---|
| `## language` | `<cfg-language>` | `en` |
| `## sections` | `<cfg-active-sections>` | (unset — means all 10 sections) |
| `## quick-sections` | `<cfg-quick-sections>` | `overview,stack,architecture,folders,services,reference` |
| `## exclude-dirs` | `<cfg-exclude-dirs>` | `node_modules,.git,vendor,__pycache__,dist,build,.next,target,.turbo,coverage` |
| `## languages` | `<cfg-file-extensions>` | `ts,js,py,go,rs,java,rb,kt,cs,php,swift,dart,ex,exs,scala` |
| `## output-format` | `<cfg-output-format>` | `markdown` |
| `## output-path` | `<cfg-output-path>` | (unset — use smart default) |
| `## max-flows` | `<cfg-max-flows>` | `8` |
| `## auto-confirm` | `<cfg-auto-confirm>` | `false` |

---

## Section Names Reference

Used by `sections` and `quick-sections` config keys and by `--sections` / `--skip-sections` CLI flags.

| Short name | Report heading |
|------------|----------------|
| `overview` | `## 1. Project Overview` |
| `stack` | `## 2. Technology Stack` |
| `architecture` | `## 3. Architecture` |
| `folders` | `## 4. Folder Structure` |
| `services` | `## 5. External Services & APIs` |
| `modules` | `## 6. Core Services / Modules` |
| `flows` | `## 7. Core Flows & Use Cases` |
| `cicd` | `## 8. CI/CD & Deployment` |
| `testing` | `## 9. Testing Strategy` |
| `reference` | `## 10. Quick Reference` |

---

## Parsing Rules

- `## sections`: `include: X,Y,Z` (whitelist) or `exclude: X,Y,Z` (blacklist) → `<cfg-active-sections>`, where X,Y,Z are short section names
- `## output-path`: supports `{project-name}` placeholder — substitute with the project directory name at resolution time
- `## exclude-dirs`: **additive by default** — the listed directories are appended to the built-in defaults. To replace the defaults entirely, prefix the value with `replace:` (e.g. `replace: generated,cache`).
- All other keys: plain single-line values

---

## Config Override Rules

**Precedence:** natural language in `$ARGUMENTS` > CLI flags > `.claude/rampup.config.md` > built-in defaults.

**Language** → `<report-language>` (default: `<cfg-language>`):
- `--lang=XX` for any ISO 639-1 code
- Natural language: "en español", "in french", "em português", "auf deutsch", "in italiano", etc.

**Sections** → `<active-sections>` (default: `<cfg-active-sections>`):
- `--sections=X,Y,Z` (include only) · `--skip-sections=X,Y,Z` (exclude)
- "only architecture" / "solo arquitectura" → architecture
- "only architecture and flows" / "solo arquitectura y flujos" → architecture,flows
- "just the basics" → overview,stack,folders,reference
- "without CI/CD" / "sin CI/CD" → remove cicd
- "without testing" / "sin testing" → remove testing

**File extensions** → `<file-extensions>` (default: `<cfg-file-extensions>`):
- `--langs=X,Y,Z`
- "C# project" → cs,fs · "kotlin project" → kt,java · "swift project" → swift · "php project" → php · "dart project" → dart · "elixir project" → ex,exs · "scala project" → scala

**Max flows** → `<max-flows>` (default: `<cfg-max-flows>`):
- `--max-flows=N` · `--flows=N`
- "few flows" / "pocos flujos" → 4 · "many flows" → 15 · "up to N flows"

**Output format** → `<output-format>` (default: `<cfg-output-format>`):
- `--format=html` · `--format=markdown`
- "in HTML format" · "as a web page" · "como página web"

**Auto-confirm** → `<auto-confirm>` (default: false):
- `--auto-confirm` · "without confirmation" · "sin confirmación" · "auto confirm"

---

## Accepted CLI Flags

`--quick`, `--skip-diagrams`, `--auto-confirm`, `--lang`, `--sections`, `--skip-sections`, `--langs`, `--max-flows`, `--flows`, `--format`
