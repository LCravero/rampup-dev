#!/usr/bin/env bash
set -euo pipefail

# ─────────────────────────────────────────────────────────
#  /rampup skill installer
#  Installs the Claude Code rampup skill for personal
#  use or for a specific project/team.
# ─────────────────────────────────────────────────────────

BOLD='\033[1m'
GREEN='\033[0;32m'
YELLOW='\033[0;33m'
CYAN='\033[0;36m'
RED='\033[0;31m'
RESET='\033[0m'

# Resolve the directory where this script lives (= skill source)
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

# Files that make up the skill (relative to SCRIPT_DIR/skill/)
SKILL_FILES=(
  "SKILL.md"
  "CLAUDE.md.snippet"
  "references/architecture-patterns.md"
  "references/config-parsing.md"
  "references/mermaid-patterns.md"
  "references/report-template.md"
)

SKILL_SOURCE="$SCRIPT_DIR/skill"

# ── Helpers ──────────────────────────────────────────────

info()    { echo -e "${CYAN}ℹ${RESET}  $1"; }
success() { echo -e "${GREEN}✓${RESET}  $1"; }
warn()    { echo -e "${YELLOW}⚠${RESET}  $1"; }
error()   { echo -e "${RED}✗${RESET}  $1"; }

confirm() {
  local prompt="$1"
  local response
  echo -en "${BOLD}${prompt}${RESET} (y/n): "
  read -r response
  [[ "$response" =~ ^[Yy]$ ]]
}

validate_source() {
  for file in "${SKILL_FILES[@]}"; do
    if [[ ! -f "$SKILL_SOURCE/$file" ]]; then
      error "Missing required file: skill/$file"
      error "Make sure you're running this script from the cloned repo directory."
      exit 1
    fi
  done
}

copy_skill_files() {
  local dest="$1"

  mkdir -p "$dest/references"

  for file in "${SKILL_FILES[@]}"; do
    cp "$SKILL_SOURCE/$file" "$dest/$file"
  done
}

snippet_already_present() {
  local claude_md="$1"
  [[ -f "$claude_md" ]] && grep -qF "invoke the \`/rampup\` skill to generate a structured report" "$claude_md"
}

# Parse ## trigger-phrases section from a rampup.config.md file.
# Usage: parse_trigger_phrases <config_path>
# Sets CUSTOM_TRIGGER_PHRASES array.
CUSTOM_TRIGGER_PHRASES=()
parse_trigger_phrases() {
  local config_path="$1"
  CUSTOM_TRIGGER_PHRASES=()
  [[ -f "$config_path" ]] || return 0
  local in_section=false
  while IFS= read -r line; do
    if [[ "$line" == "## trigger-phrases" ]]; then
      in_section=true
      continue
    fi
    if $in_section && [[ "$line" =~ ^##\  ]]; then
      break
    fi
    if $in_section && [[ "$line" =~ ^-\ [\"\'](.*)[\"\'][[:space:]]*$ ]]; then
      CUSTOM_TRIGGER_PHRASES+=("${BASH_REMATCH[1]}")
    fi
  done < "$config_path"
}

append_snippet() {
  local claude_md="$1"
  local snippet="$SKILL_SOURCE/CLAUDE.md.snippet"

  if snippet_already_present "$claude_md"; then
    warn "The /rampup snippet is already present in $claude_md — skipping."
    return 0
  fi

  # Add a blank line separator if the file exists and is non-empty
  if [[ -f "$claude_md" ]] && [[ -s "$claude_md" ]]; then
    [[ "$(tail -c 1 "$claude_md")" != "" ]] && echo "" >> "$claude_md"
    echo "" >> "$claude_md"
  fi

  # If no custom phrases, append the snippet verbatim
  if [[ ${#CUSTOM_TRIGGER_PHRASES[@]} -eq 0 ]]; then
    cat "$snippet" >> "$claude_md"
  else
    # Inject custom phrases after <!-- rampup:custom-triggers --> marker
    local injection_marker="<!-- rampup:custom-triggers -->"
    local custom_lines=""
    for phrase in "${CUSTOM_TRIGGER_PHRASES[@]}"; do
      custom_lines+="- \"${phrase}\"\n"
    done
    # Use awk to insert after the injection marker
    awk -v marker="$injection_marker" -v phrases="$custom_lines" '
      { print }
      $0 == marker { printf "%s", phrases }
    ' "$snippet" >> "$claude_md"
    info "Injected ${#CUSTOM_TRIGGER_PHRASES[@]} custom trigger phrase(s) from config."
  fi

  success "Appended /rampup trigger snippet to $claude_md"
}

# ── Main ─────────────────────────────────────────────────

echo ""
echo -e "${BOLD}/rampup — Claude Code Skill Installer${RESET}"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

# Validate source files exist
validate_source

# Ask installation mode
echo -e "How would you like to install the ${BOLD}/rampup${RESET} skill?"
echo ""
echo -e "  ${BOLD}1.${RESET} Personal   — available in every project you open with Claude Code"
echo -e "  ${BOLD}2.${RESET} Project    — available to everyone who clones this repository"
echo ""
echo -en "${BOLD}Enter 1 or 2:${RESET} "
read -r choice

echo ""

case "$choice" in
  1)
    # ── Personal install ───────────────────────────────
    DEST="$HOME/.claude/skills/rampup"
    CLAUDE_MD="$HOME/.claude/CLAUDE.md"

    info "Installing to: $DEST"

    # Check for existing installation
    if [[ -d "$DEST" ]]; then
      warn "An existing installation was found at $DEST"
      if ! confirm "Overwrite it?"; then
        info "Installation cancelled."
        exit 0
      fi
      rm -rf "$DEST"
    fi

    # Create directories and copy
    mkdir -p "$HOME/.claude/skills"
    copy_skill_files "$DEST"
    success "Skill files copied to $DEST"

    # Append snippet to personal CLAUDE.md
    if [[ ! -f "$CLAUDE_MD" ]]; then
      mkdir -p "$HOME/.claude"
      touch "$CLAUDE_MD"
      info "Created $CLAUDE_MD"
    fi

    # Detect custom trigger phrases from personal config
    personal_config="$HOME/.claude/rampup.config.md"
    parse_trigger_phrases "$personal_config"

    append_snippet "$CLAUDE_MD"

    echo ""
    echo -e "${GREEN}${BOLD}Installation complete!${RESET}"
    echo ""
    echo "  You can now use /rampup in any project, or just ask Claude:"
    echo "  \"Help me understand this project\""
    echo ""
    ;;

  2)
    # ── Project install ────────────────────────────────
    echo -en "${BOLD}Enter the path to your project root:${RESET} "
    read -r PROJECT_PATH

    # Expand ~ if present and resolve to absolute path
    PROJECT_PATH="${PROJECT_PATH/#\~/$HOME}"
    PROJECT_PATH="$(cd "$PROJECT_PATH" 2>/dev/null && pwd)" || {
      error "Directory not found: $PROJECT_PATH"
      exit 1
    }

    # Refuse to install into system directories
    case "$PROJECT_PATH/" in
      /etc/*|/usr/*|/bin/*|/sbin/*|/System/*)
        error "Refusing to install into a system directory: $PROJECT_PATH"
        error "Please choose a project directory inside your home folder."
        exit 1
        ;;
    esac

    DEST="$PROJECT_PATH/.claude/skills/rampup"
    CLAUDE_MD="$PROJECT_PATH/.claude/CLAUDE.md"

    info "Installing to: $DEST"

    # Check for existing installation
    if [[ -d "$DEST" ]]; then
      warn "An existing installation was found at $DEST"
      if ! confirm "Overwrite it?"; then
        info "Installation cancelled."
        exit 0
      fi
      rm -rf "$DEST"
    fi

    # Create directories and copy
    mkdir -p "$PROJECT_PATH/.claude/skills"
    copy_skill_files "$DEST"
    success "Skill files copied to $DEST"

    # Handle project CLAUDE.md
    if [[ ! -f "$CLAUDE_MD" ]]; then
      mkdir -p "$PROJECT_PATH/.claude"
      touch "$CLAUDE_MD"
      info "Created $CLAUDE_MD"
    fi

    # Detect custom trigger phrases from project config
    project_config="$PROJECT_PATH/.claude/rampup.config.md"
    parse_trigger_phrases "$project_config"

    append_snippet "$CLAUDE_MD"

    echo ""
    echo -e "${GREEN}${BOLD}Installation complete!${RESET}"
    echo ""
    echo "  Don't forget to commit the skill to your repository:"
    echo ""
    echo "    cd $PROJECT_PATH"
    echo "    git add .claude/skills/rampup .claude/CLAUDE.md"
    echo "    git commit -m \"feat: add /rampup skill for project onboarding\""
    echo ""
    echo "  Once pushed, every team member who pulls will have /rampup available."
    echo ""
    ;;

  *)
    error "Invalid option. Please run the script again and enter 1 or 2."
    exit 1
    ;;
esac
