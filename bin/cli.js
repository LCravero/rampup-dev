#!/usr/bin/env node

'use strict';

const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const readline = require('node:readline');

// ─────────────────────────────────────────────────────────
//  rampup-dev — Claude Code Skill Installer
// ─────────────────────────────────────────────────────────

const RESET  = '\x1b[0m';
const BOLD   = '\x1b[1m';
const GREEN  = '\x1b[32m';
const YELLOW = '\x1b[33m';
const CYAN   = '\x1b[36m';
const RED    = '\x1b[31m';

const info    = (msg) => console.log(`${CYAN}ℹ${RESET}  ${msg}`);
const success = (msg) => console.log(`${GREEN}✓${RESET}  ${msg}`);
const warn    = (msg) => console.log(`${YELLOW}⚠${RESET}  ${msg}`);
const error   = (msg) => console.error(`${RED}✗${RESET}  ${msg}`);

const SKILL_FILES = [
  'SKILL.md',
  'CLAUDE.md.snippet',
  'references/architecture-patterns.md',
  'references/config-parsing.md',
  'references/html-template.html',
  'references/mermaid-patterns.md',
  'references/report-template.md',
];

const SNIPPET_MARKER       = 'invoke the `/rampup` skill to generate a structured report';
const SNIPPET_START_MARKER = '<!-- rampup:start -->';
const SNIPPET_END_MARKER   = '<!-- rampup:end -->';
const SNIPPET_LEGACY_START = '## Project Rampup';

const SYSTEM_PATH_PREFIXES = ['/etc/', '/usr/', '/bin/', '/sbin/', '/System/'];

// Path to the bundled skill files (relative to this script)
const SKILL_SOURCE_DIR = path.resolve(__dirname, '..', 'skill');

// ── Arg parsing ───────────────────────────────────────────

const args = process.argv.slice(2);

const hasFlag = (...flags) => flags.some(f => args.includes(f));

if (hasFlag('--help', '-h')) {
  printHelp();
  process.exit(0);
}

if (hasFlag('--version', '-v')) {
  const pkg = JSON.parse(fs.readFileSync(path.resolve(__dirname, '..', 'package.json'), 'utf8'));
  console.log(pkg.version);
  process.exit(0);
}

const isForce     = hasFlag('--force');
const isUninstall = hasFlag('--uninstall');
const isPersonal  = hasFlag('--personal');
const isProject   = hasFlag('--project');

// --project can optionally take a path as the next argument
let projectPathFromFlag = null;
const projectFlagIndex = args.indexOf('--project');
if (projectFlagIndex !== -1 && args[projectFlagIndex + 1] && !args[projectFlagIndex + 1].startsWith('--')) {
  projectPathFromFlag = args[projectFlagIndex + 1];
}

// --config can point to a rampup.config.md file for custom trigger phrases
let configPathFromFlag = null;
const configFlagIndex = args.indexOf('--config');
if (configFlagIndex !== -1 && args[configFlagIndex + 1] && !args[configFlagIndex + 1].startsWith('--')) {
  configPathFromFlag = args[configFlagIndex + 1];
}

// ── Entry point ───────────────────────────────────────────

main().catch(err => {
  error(err.message || String(err));
  process.exit(1);
});

async function main() {
  printHeader();
  validateSourceFiles();

  if (isPersonal && isProject) {
    error('Cannot use --personal and --project together. Pick one.');
    process.exit(1);
  }

  let scope;     // 'personal' | 'project'
  let destDir;
  let claudeMdPath;

  if (isPersonal) {
    scope        = 'personal';
    destDir      = path.join(os.homedir(), '.claude', 'skills', 'rampup');
    claudeMdPath = path.join(os.homedir(), '.claude', 'CLAUDE.md');
  } else if (isProject) {
    scope = 'project';
    const projectPath = resolveProjectPath(projectPathFromFlag || process.cwd());
    destDir      = path.join(projectPath, '.claude', 'skills', 'rampup');
    claudeMdPath = path.join(projectPath, '.claude', 'CLAUDE.md');
  } else if (isUninstall) {
    // Uninstall without scope flag — ask interactively
    scope = await askScope();
    if (scope === 'personal') {
      destDir      = path.join(os.homedir(), '.claude', 'skills', 'rampup');
      claudeMdPath = path.join(os.homedir(), '.claude', 'CLAUDE.md');
    } else {
      const projectPath = await askProjectPath();
      destDir      = path.join(projectPath, '.claude', 'skills', 'rampup');
      claudeMdPath = path.join(projectPath, '.claude', 'CLAUDE.md');
    }
  } else {
    // Fully interactive
    scope = await askScope();
    if (scope === 'personal') {
      destDir      = path.join(os.homedir(), '.claude', 'skills', 'rampup');
      claudeMdPath = path.join(os.homedir(), '.claude', 'CLAUDE.md');
    } else {
      const projectPath = await askProjectPath();
      destDir      = path.join(projectPath, '.claude', 'skills', 'rampup');
      claudeMdPath = path.join(projectPath, '.claude', 'CLAUDE.md');
    }
  }

  if (isUninstall) {
    await uninstall(destDir, claudeMdPath, scope);
  } else {
    await install(destDir, claudeMdPath, scope);
  }
}

// ── Install ───────────────────────────────────────────────

async function install(destDir, claudeMdPath, scope) {
  info(`Installing to: ${destDir}`);

  // Check existing installation
  if (fs.existsSync(destDir)) {
    warn(`An existing installation was found at ${destDir}`);
    if (!isForce) {
      const confirmed = await confirm('Overwrite it?');
      if (!confirmed) {
        info('Installation cancelled.');
        process.exit(0);
      }
    }
    fs.rmSync(destDir, { recursive: true, force: true });
  }

  // Copy skill files
  fs.mkdirSync(path.join(destDir, 'references'), { recursive: true });
  for (const file of SKILL_FILES) {
    const src  = path.join(SKILL_SOURCE_DIR, file);
    const dest = path.join(destDir, file);
    fs.copyFileSync(src, dest);
  }
  success(`Skill files copied to ${destDir}`);

  // Ensure CLAUDE.md exists
  if (!fs.existsSync(claudeMdPath)) {
    fs.mkdirSync(path.dirname(claudeMdPath), { recursive: true });
    fs.writeFileSync(claudeMdPath, '', 'utf8');
    info(`Created ${claudeMdPath}`);
  }

  // Append snippet (with optional custom trigger phrases from config)
  const configPath = resolveConfigPath(scope, destDir.replace(/\/.claude\/skills\/rampup$/, ''));
  const customPhrases = parseTriggerPhrases(configPath);
  appendSnippet(claudeMdPath, customPhrases);

  console.log('');
  console.log(`${GREEN}${BOLD}Installation complete!${RESET}`);
  console.log('');

  if (scope === 'personal') {
    console.log('  You can now use /rampup in any project, or just ask Claude:');
    console.log('  "Help me understand this project"');
  } else {
    console.log('  Don\'t forget to commit the skill to your repository:');
    console.log('');
    console.log(`    git add .claude/skills/rampup .claude/CLAUDE.md`);
    console.log(`    git commit -m "feat: add /rampup skill for project onboarding"`);
    console.log('');
    console.log('  Once pushed, every team member who pulls will have /rampup available.');
  }
  console.log('');
}

// ── Uninstall ─────────────────────────────────────────────

async function uninstall(destDir, claudeMdPath, scope) {
  if (!fs.existsSync(destDir)) {
    warn(`No installation found at ${destDir}`);
    process.exit(0);
  }

  if (!isForce) {
    const confirmed = await confirm(`Remove /rampup skill from ${destDir}?`);
    if (!confirmed) {
      info('Uninstall cancelled.');
      process.exit(0);
    }
  }

  // Remove skill directory
  fs.rmSync(destDir, { recursive: true, force: true });
  success(`Removed skill directory: ${destDir}`);

  // Remove snippet from CLAUDE.md
  if (fs.existsSync(claudeMdPath)) {
    removeSnippet(claudeMdPath);
  }

  console.log('');
  console.log(`${GREEN}${BOLD}Uninstall complete.${RESET}`);
  console.log('');
}

// ── CLAUDE.md helpers ─────────────────────────────────────

/**
 * Resolve the path to a rampup.config.md file given the install scope.
 * Returns null if no config file is found or a path was not provided.
 */
function resolveConfigPath(scope, projectPath) {
  if (configPathFromFlag) {
    const resolved = path.resolve(configPathFromFlag);
    if (!fs.existsSync(resolved)) {
      warn(`Config file not found at ${resolved} — custom trigger phrases will not be applied.`);
      return null;
    }
    return resolved;
  }
  if (scope === 'project' && projectPath) {
    const candidate = path.join(projectPath, '.claude', 'rampup.config.md');
    if (fs.existsSync(candidate)) return candidate;
  }
  if (scope === 'personal') {
    const candidate = path.join(os.homedir(), '.claude', 'rampup.config.md');
    if (fs.existsSync(candidate)) return candidate;
  }
  return null;
}

/**
 * Parse the ## trigger-phrases section from a rampup.config.md file.
 * Returns an array of phrase strings (empty array if not found).
 */
function parseTriggerPhrases(configPath) {
  if (!configPath || !fs.existsSync(configPath)) return [];
  const content = fs.readFileSync(configPath, 'utf8');
  const lines = content.split('\n');
  const phrases = [];
  let inSection = false;
  for (const line of lines) {
    if (line.trim() === '## trigger-phrases') { inSection = true; continue; }
    if (inSection && /^## /.test(line.trim())) break;
    if (inSection) {
      const match = line.match(/^- ["'](.+)["']\s*$/);
      if (match) phrases.push(match[1]);
    }
  }
  return phrases;
}

function appendSnippet(claudeMdPath, customPhrases = []) {
  let existing = fs.existsSync(claudeMdPath) ? fs.readFileSync(claudeMdPath, 'utf8') : '';
  if (existing.includes(SNIPPET_START_MARKER) || existing.includes(SNIPPET_MARKER)) {
    warn(`The /rampup snippet is already present in ${claudeMdPath} — skipping.`);
    return;
  }

  let snippet = fs.readFileSync(path.join(SKILL_SOURCE_DIR, 'CLAUDE.md.snippet'), 'utf8');

  if (customPhrases.length > 0) {
    const injectionMarker = '<!-- rampup:custom-triggers -->';
    const injectionIdx = snippet.indexOf(injectionMarker);
    if (injectionIdx !== -1) {
      const customLines = customPhrases.map(p => `- "${p}"`).join('\n');
      snippet = snippet.slice(0, injectionIdx + injectionMarker.length)
        + '\n' + customLines + '\n'
        + snippet.slice(injectionIdx + injectionMarker.length);
      info(`Injecting ${customPhrases.length} custom trigger phrase(s) from config.`);
    }
  }

  if (existing.length > 0 && !existing.endsWith('\n')) existing += '\n';
  if (existing.length > 0) existing += '\n';

  fs.writeFileSync(claudeMdPath, existing + snippet, 'utf8');
  success(`Appended /rampup trigger snippet to ${claudeMdPath}`);
}

function removeSnippet(claudeMdPath) {
  const content = fs.readFileSync(claudeMdPath, 'utf8');

  const startIdx = content.indexOf(SNIPPET_START_MARKER);
  const endIdx   = content.indexOf(SNIPPET_END_MARKER);

  if (startIdx !== -1 && endIdx !== -1 && endIdx > startIdx) {
    const afterEnd = content.slice(endIdx + SNIPPET_END_MARKER.length);
    let before = content.slice(0, startIdx);
    before = before.replace(/\n+$/, '');
    const after = afterEnd.replace(/^\n+/, '');
    const result = before.length > 0
      ? before + '\n' + (after.length > 0 ? '\n' + after : '')
      : after;
    fs.writeFileSync(claudeMdPath, result, 'utf8');
    success(`Removed /rampup snippet from ${claudeMdPath}`);
    return;
  }

  const legacyIdx = content.indexOf(SNIPPET_LEGACY_START);
  if (legacyIdx === -1) {
    warn(`/rampup snippet not found in ${claudeMdPath} — skipping cleanup.`);
    return;
  }
  warn(`Legacy snippet detected (no end marker) — removing from '${SNIPPET_LEGACY_START}' to end of file.`);
  let before = content.slice(0, legacyIdx);
  before = before.replace(/\n+$/, '');
  if (before.length > 0) before += '\n';
  fs.writeFileSync(claudeMdPath, before, 'utf8');
  success(`Removed /rampup snippet from ${claudeMdPath}`);
}

// ── Validation ────────────────────────────────────────────

function validateSourceFiles() {
  for (const file of SKILL_FILES) {
    const fullPath = path.join(SKILL_SOURCE_DIR, file);
    if (!fs.existsSync(fullPath)) {
      error(`Missing required skill file: ${file}`);
      error('The npm package may be corrupted. Try reinstalling: npm install -g rampup-dev');
      process.exit(1);
    }
  }
}

function resolveProjectPath(inputPath) {
  const expanded = inputPath.startsWith('~')
    ? path.join(os.homedir(), inputPath.slice(1))
    : inputPath;
  const resolved = path.resolve(expanded);
  if (!fs.existsSync(resolved)) {
    error(`Directory not found: ${resolved}`);
    process.exit(1);
  }
  if (SYSTEM_PATH_PREFIXES.some(p => (resolved + '/').startsWith(p))) {
    error(`Refusing to install into a system directory: ${resolved}`);
    error('Please choose a project directory inside your home folder.');
    process.exit(1);
  }
  return resolved;
}

// ── Interactive prompts ───────────────────────────────────

function createRl() {
  return readline.createInterface({ input: process.stdin, output: process.stdout });
}

function question(rl, prompt) {
  return new Promise(resolve => rl.question(prompt, resolve));
}

async function askScope() {
  const rl = createRl();
  console.log(`How would you like to install the ${BOLD}/rampup${RESET} skill?\n`);
  console.log(`  ${BOLD}1.${RESET} Personal   — available in every project you open with Claude Code`);
  console.log(`  ${BOLD}2.${RESET} Project    — available to everyone who clones this repository\n`);
  const answer = await question(rl, `${BOLD}Enter 1 or 2:${RESET} `);
  rl.close();
  console.log('');
  const trimmed = answer.trim();
  if (trimmed !== '1' && trimmed !== '2') {
    error('Invalid option. Please run the command again and enter 1 or 2.');
    process.exit(1);
  }
  return trimmed === '1' ? 'personal' : 'project';
}

async function askProjectPath() {
  const rl = createRl();
  const answer = await question(rl, `${BOLD}Enter the path to your project root${RESET} [${process.cwd()}]: `);
  rl.close();
  console.log('');
  const input = answer.trim() || process.cwd();
  return resolveProjectPath(input);
}

async function confirm(prompt) {
  const rl = createRl();
  const answer = await question(rl, `${BOLD}${prompt}${RESET} (y/n): `);
  rl.close();
  return /^[Yy]$/.test(answer.trim());
}

// ── Help / header ─────────────────────────────────────────

function printHeader() {
  console.log('');
  console.log(`${BOLD}/rampup — Claude Code Skill Installer${RESET}`);
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('');
}

function printHelp() {
  console.log(`
${BOLD}rampup-dev${RESET} — Install the /rampup Claude Code skill

${BOLD}USAGE${RESET}
  npx rampup-dev [options]

${BOLD}OPTIONS${RESET}
  --personal           Install for your user (all projects)
  --project [path]     Install into a specific project (default: current dir)
  --config <path>      Path to rampup.config.md to merge custom trigger phrases
  --force              Overwrite existing installation without prompting
  --uninstall          Remove the skill and clean up CLAUDE.md
  --version            Print version
  --help               Show this help

${BOLD}EXAMPLES${RESET}
  npx rampup-dev                              Interactive install
  npx rampup-dev --personal                   Personal install (no prompts for scope)
  npx rampup-dev --project ./my-app           Project install into ./my-app
  npx rampup-dev --uninstall --personal       Remove personal install
  npx rampup-dev --config .claude/rampup.config.md  Install with custom trigger phrases
`);
}
