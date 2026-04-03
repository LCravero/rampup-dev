# /rampup — Installation Guide

For the recommended installation method, see the [Quick Start](./README.md#quick-start) in the README.

This guide covers all installation options in detail, including manual setup for teams that need full control.

---

## Prerequisites

- [Claude Code](https://claude.ai/code) installed and configured

---

## Option A — npx (recommended)

```bash
npx rampup-dev
```

Runs an interactive installer that asks whether to install for personal use or for a specific project.

**Flags:**

```bash
npx rampup-dev --personal              # Personal install (no scope prompt)
npx rampup-dev --project ./my-app      # Project install into ./my-app
npx rampup-dev --force                 # Overwrite without prompting
npx rampup-dev --uninstall --personal  # Remove personal install
```

**Verify:** Open Claude Code in any project and run `/rampup quick` — you should see the analysis start within seconds.

> **Model note:** The skill works with any model (Opus, Sonnet, Haiku). For best results with large codebases, use Opus — see [Model & effort](./README.md#model--effort).

---

## Option B — Project install (manual, recommended for teams)

Installs the skill inside the repository so every team member gets it automatically
when they clone or pull the project.

```bash
# From your project root
mkdir -p .claude/skills
cp -r /path/to/rampup-dev/skill .claude/skills/rampup
```

Then add the trigger snippet to your project's CLAUDE.md:

```bash
cat /path/to/rampup-dev/skill/CLAUDE.md.snippet >> .claude/CLAUDE.md
```

Commit both to the repository:

```bash
git add .claude/skills/rampup .claude/CLAUDE.md
git commit -m "feat: add /rampup skill for project onboarding"
```

From this point, any engineer who clones the repo and opens Claude Code will have
`/rampup` available — and Claude will invoke it automatically when they ask to
understand the project in natural language.

---

## Option C — Personal install (manual)

Installs the skill globally for your user, available in every project you open.

```bash
mkdir -p ~/.claude/skills
cp -r /path/to/rampup-dev/skill ~/.claude/skills/rampup
```

Then add the trigger snippet to your personal CLAUDE.md:

```bash
cat ~/.claude/skills/rampup/CLAUDE.md.snippet >> ~/.claude/CLAUDE.md
```

---

## Uninstall

```bash
npx rampup-dev --uninstall --personal
# or
npx rampup-dev --uninstall --project ./my-app
```

> **Note:** If you installed via the bash script (`rampup-install.sh`), uninstall is not supported by that script. Use `npx rampup-dev --uninstall` instead.

This removes the skill directory and cleans the trigger snippet from your CLAUDE.md.

---

## File structure

```
rampup-dev/
  bin/
    cli.js                     The npx installer script
  skill/
    SKILL.md                   Internal prompt loaded by Claude Code (you don't need to read or edit this)
    CLAUDE.md.snippet          Copy this into your project or personal CLAUDE.md
    references/
      architecture-patterns.md  Known architecture pattern definitions
      config-parsing.md         Config key table, parsing rules, CLI flags, and override rules
      mermaid-patterns.md       Mermaid diagram syntax reference
      report-template.md        Markdown template for the generated report
  rampup-install.sh            Bash-based installer (alternative to npx)
  INSTALL.md                   This file
```
