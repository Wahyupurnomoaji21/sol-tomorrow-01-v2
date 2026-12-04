import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// SOL Tomorrow v2 — "The Sharpest Call Wins" (make.fun)
// Rebuilt 5 Dec 2026 ~02:45 WIB because v1's thesis broke overnight:
//   CoinGecko SOL $62.75 (-6.1% 24h), BTC $49,413 (-3.9% 24h);
//   Kraken last $62.83, 24h low $61.97 / high $69.74, open $68.68.
// v1 called $68-$70 with invalidation below $65.50 — that level has now
// printed, so v2 flips to the side the tape is actually on: continuation
// lower toward the flush low, invalidated only by a reclaim of $65.50.
//
// The program only writes the fixed call below to the grader's output
// directory. The gate runs first so a malformed entry can never be
// written silently, and every path is built from import.meta.url plus
// MAKEFUN_OUTPUT_DIR, never from a relative path — the grader runs the
// program from its own directory, not from the repo.

const LEVELS = {
  targetLow: 60,
  targetHigh: 62,
  brokenSupport: 65.5,
  flushLow: 61.97,
  reclaim: 68,
} as const;

function buildCall(): string {
  const thesis =
    `it broke below $${LEVELS.brokenSupport.toFixed(2)} support and flushed to $${LEVELS.flushLow.toFixed(2)}, ` +
    `down 6.1% while BTC fell 3.9%, with sellers in control and no bounce yet`;
  const invalidation =
    `The call fails if SOL closes back above $${LEVELS.brokenSupport.toFixed(2)}, ` +
    `reclaiming support and reopening $${LEVELS.reclaim}`;
  return (
    `SOL closes tomorrow near $${LEVELS.targetLow}-$${LEVELS.targetHigh}: ${thesis}. ` +
    `${invalidation}.`
  );
}

function assertEntry(text: string): void {
  if (text.length < 1 || text.length > 300) {
    throw new Error(`entry is ${text.length} chars, outside the 1-300 gate`);
  }
  if (text.trim().length === 0) {
    throw new Error("entry is blank");
  }
}

function main(): void {
  const entry = buildCall();
  assertEntry(entry);
  const repoRoot = dirname(fileURLToPath(import.meta.url));
  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? join(repoRoot, "output");
  mkdirSync(outDir, { recursive: true });
  const target = join(outDir, "entry.txt");
  writeFileSync(target, entry, "utf8");
  console.log(`wrote ${entry.length} chars to ${target}`);
}

main();
