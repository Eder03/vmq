// Stop hook: if project files changed (or a commit landed) after the last memory update,
// ask Claude once to update .claude/memory before finishing.
const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

let input = {};
try {
  input = JSON.parse(fs.readFileSync(0, 'utf8') || '{}');
} catch {}
// Already blocked once in this stop cycle → let Claude stop, no loop.
if (input.stop_hook_active) process.exit(0);

const root = process.env.CLAUDE_PROJECT_DIR || process.cwd();
const memDir = path.join(root, '.claude', 'memory');
const mtime = (f) => {
  try {
    return fs.statSync(f).mtimeMs;
  } catch {
    return 0;
  }
};
const git = (cmd) => execSync(`git ${cmd}`, { cwd: root, encoding: 'utf8' }).trim();

try {
  // Memory counts as updated by a file edit or by a commit that includes it (memory committed with the code).
  const memCommit = Number(git('log -1 --format=%ct -- .claude/memory') || 0) * 1000;
  const memUpdated = Math.max(memCommit, ...fs.readdirSync(memDir).map((f) => mtime(path.join(memDir, f))));
  // Commits that only touch .claude/ (e.g. the memory itself) don't count as new work.
  const lastCommit = Number(git(`log -1 --format=%ct -- . ":(exclude).claude"`) || 0) * 1000;
  const changed = git('status --porcelain --untracked-files=all')
    .split('\n')
    .filter(Boolean)
    .map((l) => l.slice(3).replace(/^"|"$/g, ''))
    .filter((f) => !f.startsWith('.claude/'))
    .map((f) => mtime(path.join(root, f)));
  const lastWork = Math.max(lastCommit, ...changed);

  if (lastWork > memUpdated) {
    console.log(
      JSON.stringify({
        decision: 'block',
        reason:
          'Project changed since the last memory update. Before finishing, update .claude/memory/: ' +
          'overwrite session-context.md with the current status and next steps; add new lessons to ' +
          'learnings.md, pitfalls to gotchas.md and non-obvious choices to decisions.md (only if there are any). Keep it short.',
      }),
    );
  }
} catch {
  // Never break the session because of the reminder.
}
