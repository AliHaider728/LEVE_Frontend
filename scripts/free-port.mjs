// Frees the dev port before `next dev` binds to it, so `npm run dev` always
// starts cleanly even when a previous dev server is still running.
// Runs automatically as the npm "predev" hook. Best-effort: never blocks startup.
import { execSync } from "node:child_process";

const port = Number(process.env.PORT || process.argv[2] || 3001);

function pidsOnPort(p) {
  const pids = new Set();
  try {
    if (process.platform === "win32") {
      const out = execSync("netstat -ano -p tcp", { encoding: "utf8" });
      for (const line of out.split(/\r?\n/)) {
        const cols = line.trim().split(/\s+/);
        // Proto  Local Address  Foreign Address  State  PID
        if (cols.length >= 5 && cols[3] === "LISTENING" && cols[1].endsWith(":" + p)) {
          pids.add(cols[4]);
        }
      }
    } else {
      const out = execSync(`lsof -ti tcp:${p} 2>/dev/null || true`, { encoding: "utf8" });
      out.split(/\r?\n/).filter(Boolean).forEach((x) => pids.add(x));
    }
  } catch {
    /* netstat/lsof unavailable — nothing to free */
  }
  // Never let this script kill its own process tree.
  return [...pids].filter((pid) => pid && pid !== String(process.pid));
}

const pids = pidsOnPort(port);
for (const pid of pids) {
  try {
    execSync(process.platform === "win32" ? `taskkill /F /PID ${pid}` : `kill -9 ${pid}`, { stdio: "ignore" });
    console.log(`[predev] freed port ${port} (stopped PID ${pid})`);
  } catch {
    /* already gone or not permitted */
  }
}

if (pids.length) {
  // Give the OS a moment to release the socket before `next dev` binds.
  Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 900);
} else {
  console.log(`[predev] port ${port} already free`);
}
