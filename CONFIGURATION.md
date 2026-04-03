# /rampup — Configuration Reference

Zero configuration required — the skill works out of the box. This document covers the 8 available config keys for teams that want to customize the analysis.

For installation and usage, see [README.md](./README.md).

---

## The config file

**File locations:**

- **Project install** (shared with your team): `<project-root>/.claude/rampup.config.md`
- **Personal install** (just for you): `~/.claude/rampup.config.md`

The format is plain Markdown. Each `## heading` is a config key. The text below it (until the next `##` heading or end of file) is the value. Lines starting with `#` inside a block are treated as comments and ignored.

```markdown
# /rampup Configuration

## language

# Report language — ISO 639-1 code. Default: en
es

## output-path

# Where to save the report. Default: ./ONBOARDING.md
docs/onboarding/{project-name}.md
```

**Precedence:** `.claude/rampup.config.md` values are defaults. CLI flags and natural language in your message override them.

---

## Config keys

### `language`

Language for the generated report. Accepts any ISO 639-1 code.

**Default:** `en`

```markdown
## language
es
```

Can also be set per-invocation: `/rampup en español`, `/rampup --lang=pt`

---

### `sections`

Which report sections to include or exclude. Use `include:` for a whitelist, `exclude:` for a blacklist.

**Default:** all 10 sections

**Available section names:** `overview`, `stack`, `architecture`, `folders`, `services`, `modules`, `flows`, `cicd`, `testing`, `reference`

```markdown
## sections
exclude: cicd,testing
```

```markdown
## sections
include: overview,stack,architecture,flows,reference
```

Can also be set per-invocation: `--sections=overview,stack,reference` or `--skip-sections=cicd,testing`

---

### `quick-sections`

Which sections to include when running in quick mode (`/rampup quick`).

**Default:** `overview,stack,architecture,folders,services,reference`

```markdown
## quick-sections
overview,stack,reference
```

---

### `exclude-dirs`

Directories to skip during analysis. Comma-separated directory names.

**Default:** `node_modules,.git,vendor,__pycache__,dist,build,.next,target,.turbo,coverage`

**Behavior:** additive by default — your list is appended to the defaults. To replace the defaults entirely, prefix with `replace:`.

```markdown
## exclude-dirs
generated,fixtures
```

```markdown
## exclude-dirs
replace: generated,fixtures
```

---

### `languages`

File extensions to scan when searching for code patterns. Comma-separated, without dots.

**Default:** `ts,js,py,go,rs,java,rb,kt,cs,php,swift,dart,ex,exs,scala`

```markdown
## languages
kt,java
```

Can also be set per-invocation: `--langs=kt,java` or "kotlin project"

---

### `output-format`

Report output format.

**Default:** `markdown`
**Options:** `markdown`, `html`

```markdown
## output-format
html
```

HTML output includes embedded Mermaid JS so diagrams render in a browser. Can also be set per-invocation: `--format=html`

---

### `output-path`

Where to save the generated report. Supports the `{project-name}` placeholder (replaced with the current directory name).

**Default:** `./ONBOARDING.md` (markdown) or `./ONBOARDING.html` (html)

```markdown
## output-path
docs/onboarding/{project-name}.md
```

---

### `max-flows`

Maximum number of core flows to trace and diagram.

**Default:** `8`

```markdown
## max-flows
5
```

Reduce this for faster analysis in large codebases. Can also be set per-invocation: `--max-flows=5`, `--flows=5`

---

### `auto-confirm`

Skip the flow confirmation prompt (Step 4) and proceed directly to diagram generation.

**Default:** `false`

```markdown
## auto-confirm
true
```

Can also be set per-invocation: `--auto-confirm` or "without confirmation" / "sin confirmación"

---

## Recipes

### Multilingual team (Spanish reports, saved to docs/)

```markdown
# /rampup Configuration

## language
es

## output-path
docs/onboarding/{project-name}.md
```

### Large monorepo (skip irrelevant dirs, focus on backend stack)

```markdown
# /rampup Configuration

## exclude-dirs
node_modules,.git,dist,build,.next,coverage,fixtures,__mocks__,storybook-static

## languages
ts,js

## max-flows
5

## sections
exclude: cicd
```

### HTML report for sharing

```markdown
# /rampup Configuration

## output-format
html

## output-path
docs/ONBOARDING.html
```

---

## Per-invocation overrides

You can override any config value for a single run using CLI flags or natural language:

| Goal | CLI flag | Natural language |
|---|---|---|
| Different language | `--lang=es` | "en español" |
| Include only some sections | `--sections=overview,stack,flows` | "only architecture and flows" |
| Exclude sections | `--skip-sections=cicd,testing` | "without CI/CD" |
| Different file types | `--langs=kt,java` | "kotlin project" |
| Fewer flows | `--flows=4` | "few flows" |
| HTML output | `--format=html` | "as a web page" |
| Quick mode | `--quick` | "quick overview" |
| Skip diagrams | `--skip-diagrams` | "no diagrams" |
| Skip confirmation prompt | `--auto-confirm` | "without confirmation" |

---

## Gotchas

- **`exclude-dirs` is additive by default.** Your entries are appended to the built-in defaults. Use `replace:` prefix to fully override them.
- **`sections` short names are case-sensitive.** Use lowercase: `cicd`, not `CI/CD`.
- **`output-path` parent directories are created automatically** if they don't exist.
- **The config file is read at skill invocation time,** not at install time. You can edit it anytime without reinstalling.

---

## Model configuration

The model used by `/rampup` is determined by your Claude Code session, not by the config file. This is a Claude Code harness constraint: the `model:` frontmatter field is resolved **before** the skill executes, so it cannot be overridden at runtime via `rampup.config.md`.

**To set the model for a single run:**

```
/model opus
/rampup
```

**To permanently pin a model** (if your plan supports it), edit the installed `SKILL.md` and add `model: opus` (or `sonnet`, `haiku`) to the frontmatter:

```yaml
---
name: rampup
...
model: opus
effort: high
...
---
```

The file location depends on your install type:
- **Personal install:** `~/.claude/skills/rampup/SKILL.md`
- **Project install:** `<project-root>/.claude/skills/rampup/SKILL.md`

**Why not a config key?** The config file (`.claude/rampup.config.md`) is parsed inside Step 0 of the skill, which runs **after** the Claude Code harness has already selected the model. Adding a `model` config key would have no effect and would be misleading.
