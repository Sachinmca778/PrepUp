// Daemonized dev server starter
// Usage: node scripts/start-dev.js
const { spawn, execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const LOG = fs.openSync(path.join(ROOT, 'dev.log'), 'a');

// Kill anything already on port 3000 (stale server)
try {
  const pids = execSync("pgrep -f 'next dev' || true").toString().trim();
  if (pids) {
    execSync("pkill -f 'next dev' || true");
    execSync("pkill -f 'npm run dev' || true");
  }
} catch (e) { /* nothing to kill */ }

const child = spawn(
  'bash',
  ['-c', 'cd "' + ROOT + '" && exec npm run dev'],
  {
    detached: true,
    stdio: ['ignore', LOG, LOG],
    cwd: ROOT,
    env: process.env,
  }
);
child.unref();
console.log('dev server daemonized, pid:', child.pid);
