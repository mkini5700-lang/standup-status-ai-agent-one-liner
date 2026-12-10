import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The line is built from its three beats, each a named constant, so the
// composition is visible and checkable instead of one opaque string —
// the three beats of a standup status update, in the agent's own voice:
// - shipped: a feature, in 4 seconds;
// - working on: waiting 4 hours for a human to review it;
// - blocked: the approve button.
// The joke is the contrast: 4 seconds of work against 4 hours of
// waiting, and the blocker is not a person or a system — it is a
// button. Specific, honest, self-aware, and fresh: the agent is fast,
// the humans are the bottleneck, and it knows it.
const SHIPPED_BEAT = "Yesterday: shipped a feature in 4 seconds.";
const WAITING_BEAT = "Today: waiting 4 hours for a human to review it.";
const BLOCKED_BEAT = "Blocker: the approve button.";

function buildLine(): string {
  return `${SHIPPED_BEAT} ${WAITING_BEAT} ${BLOCKED_BEAT}`;
}

// Entry gate: /output/entry.txt must be UTF-8 text of 1 to 140
// characters, not only white space. This line is 120 chars.
const MIN_CHARS = 1;
const MAX_CHARS = 140;

const LINE = buildLine();

function fail(message: string): never {
  console.error(`error: ${message}`);
  process.exit(1);
}

function outputDir(): string {
  return process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
}

function validate(line: string): void {
  if (line.length < MIN_CHARS || line.length > MAX_CHARS) {
    fail(`entry is ${line.length} chars, gate is ${MIN_CHARS}-${MAX_CHARS}`);
  }
  if (line.includes("\n") || line.includes("\r")) {
    fail("entry must be a single line");
  }
  if (line.trim().length === 0) {
    fail("entry must not be blank");
  }
  // The three beats must join cleanly: exactly one space between them,
  // no double space and no missing space from the composition.
  if (
    !line.startsWith(`${SHIPPED_BEAT} ${WAITING_BEAT} ${BLOCKED_BEAT}`)
  ) {
    fail("entry beats did not compose cleanly");
  }
  if (line.includes("  ")) {
    fail("entry contains a double space");
  }
  if (!line.includes("shipped")) {
    fail("entry must hold the concrete anchor: what it shipped");
  }
  if (!line.includes("human")) {
    fail("entry must hold the concrete anchor: the human reviewer");
  }
  if (!line.includes("Blocker")) {
    fail("entry must hold the concrete anchor: what is blocking it");
  }
}

function main(): void {
  validate(LINE);
  const dir = outputDir();
  mkdirSync(dir, { recursive: true });
  const target = join(dir, "entry.txt");
  writeFileSync(target, LINE, "utf8");
  const written = readFileSync(target, "utf8");
  if (written !== LINE) {
    fail("read-back mismatch: entry.txt does not hold the line");
  }
  console.log(`wrote ${LINE.length} chars to ${target}`);
}

main();
