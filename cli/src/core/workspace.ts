// Working-copy + diff helpers.
// Fettle never lets Codex touch the original agent directly: it works on a
// throwaway copy, and only after the benchmark gate passes does `--apply`
// copy the change back. This is what makes every fix rollback-safe.
import { cpSync, mkdtempSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";

export function copyAgent(srcDir: string): string {
  const work = mkdtempSync(join(tmpdir(), "fettle-"));
  cpSync(srcDir, work, { recursive: true });
  return work;
}

export function discard(dir: string): void {
  try {
    rmSync(dir, { recursive: true, force: true });
  } catch {
    /* best effort */
  }
}

/** Remove interpreter/test caches that Codex may create while validating a fix. */
export function cleanTransientArtifacts(dir: string): void {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === "__pycache__" || entry.name === ".pytest_cache") {
        rmSync(path, { recursive: true, force: true });
      } else {
        cleanTransientArtifacts(path);
      }
    } else if (/\.(?:pyc|pyo)$/.test(entry.name)) {
      rmSync(path, { force: true });
    }
  }
}

/** Copy the fixed working copy back over the original agent (the "merge"). */
export function applyBack(workDir: string, srcDir: string): void {
  cpSync(workDir, srcDir, { recursive: true });
}

/** Unified diff between the original agent and the Codex-modified copy.
 *  Uses `git diff --no-index`, which works without a git repository. */
export function unifiedDiff(origDir: string, modDir: string): string {
  const proc = spawnSync(
    "git",
    ["diff", "--no-index", "--", origDir, modDir],
    { encoding: "utf8", maxBuffer: 1024 * 1024 * 20 },
  );
  // git diff exits 1 when there ARE differences — that's success for us.
  return proc.stdout || "";
}
