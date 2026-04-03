'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const { execFileSync, spawnSync } = require('node:child_process');
const path = require('node:path');
const fs = require('node:fs');
const os = require('node:os');

const CLI = path.resolve(__dirname, '..', 'bin', 'cli.js');
const PKG = JSON.parse(fs.readFileSync(path.resolve(__dirname, '..', 'package.json'), 'utf8'));

function run(...args) {
  return spawnSync(process.execPath, [CLI, ...args], { encoding: 'utf8' });
}

// ── Version & Help ─────────────────────────────────────────

test('--version prints package version', () => {
  const result = run('--version');
  assert.equal(result.status, 0);
  assert.match(result.stdout.trim(), new RegExp(`^${PKG.version.replace('.', '\\.')}$`));
});

test('-v prints package version', () => {
  const result = run('-v');
  assert.equal(result.status, 0);
  assert.match(result.stdout.trim(), new RegExp(`^${PKG.version.replace('.', '\\.')}$`));
});

test('--help exits 0 and mentions rampup-dev', () => {
  const result = run('--help');
  assert.equal(result.status, 0);
  assert.match(result.stdout, /rampup-dev/);
});

test('-h exits 0', () => {
  const result = run('-h');
  assert.equal(result.status, 0);
});

// ── Source file validation ─────────────────────────────────

test('all required skill files exist on disk', () => {
  const SKILL_DIR = path.resolve(__dirname, '..', 'skill');
  const required = [
    'SKILL.md',
    'CLAUDE.md.snippet',
    'references/architecture-patterns.md',
    'references/config-parsing.md',
    'references/html-template.html',
    'references/mermaid-patterns.md',
    'references/report-template.md',
  ];
  for (const file of required) {
    const fullPath = path.join(SKILL_DIR, file);
    assert.ok(fs.existsSync(fullPath), `Missing skill file: ${file}`);
  }
});

// ── System path rejection ──────────────────────────────────

test('--project /etc/foo exits with error', () => {
  const result = run('--project', '/etc/foo');
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /system directory|not found/i);
});

test('--project /usr/local exits with error', () => {
  const result = run('--project', '/usr/local');
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /system directory/i);
});

// ── Conflicting flags ──────────────────────────────────────

test('--personal and --project together exits with error', () => {
  const result = run('--personal', '--project', '/tmp');
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /Cannot use --personal and --project together/);
});

// ── Install to temp dir ────────────────────────────────────

test('--project installs all skill files to target directory', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'rampup-test-'));
  try {
    const result = run('--project', tmpDir, '--force');
    assert.equal(result.status, 0, `CLI failed:\n${result.stderr}`);

    const destSkill = path.join(tmpDir, '.claude', 'skills', 'rampup');
    const expected = [
      'SKILL.md',
      'CLAUDE.md.snippet',
      'references/architecture-patterns.md',
      'references/config-parsing.md',
      'references/html-template.html',
      'references/mermaid-patterns.md',
      'references/report-template.md',
    ];
    for (const file of expected) {
      assert.ok(
        fs.existsSync(path.join(destSkill, file)),
        `Installed file missing: ${file}`
      );
    }
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('--project appends snippet to CLAUDE.md', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'rampup-test-'));
  try {
    run('--project', tmpDir, '--force');
    const claudeMd = path.join(tmpDir, '.claude', 'CLAUDE.md');
    assert.ok(fs.existsSync(claudeMd), 'CLAUDE.md was not created');
    const content = fs.readFileSync(claudeMd, 'utf8');
    assert.match(content, /<!-- rampup:start -->/);
    assert.match(content, /<!-- rampup:end -->/);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('installing twice with --force does not duplicate snippet', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'rampup-test-'));
  try {
    run('--project', tmpDir, '--force');
    run('--project', tmpDir, '--force');
    const claudeMd = path.join(tmpDir, '.claude', 'CLAUDE.md');
    const content = fs.readFileSync(claudeMd, 'utf8');
    const count = (content.match(/<!-- rampup:start -->/g) || []).length;
    assert.equal(count, 1, 'Snippet was duplicated on second install');
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});
