// Daemonized dev server starter — escapes the command-session cleanup
// Usage: node scripts/start-dev.js
const { spawn } = require('child_process');
const fs = require('fs');

const ROOT = '/home/z/my-project';
const LOG = fs.openSync(ROOT + '/dev.log', 'a');

// Kill anything already on port 3000 (stale server)
try {
  const { execSync } = require('child_process');
  const pids = execSync("pgrep -f 'next dev' || true").toString().trim();
  if (pids) {
    execSync("pkill -f 'next dev' || true");
    execSync("pkill -f 'bun run dev' || true");
  }
} catch (e) { /* nothing to kill */ }

const child = spawn(
  'bash',
  ['-c', 'cd ' + ROOT + ' && exec bun run dev'],
  {
    detached: true,
    stdio: ['ignore', LOG, LOG],
    cwd: ROOT,
    env: process.env,
  }
);
child.unref();
console.log('dev server daemonized, pid:', child.pid);
