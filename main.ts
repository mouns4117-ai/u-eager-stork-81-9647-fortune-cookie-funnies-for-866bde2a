// Fortune Cookie Funnies for Engineers — make.fun entry.
// Writes one fortune-cookie message for a software engineer (<=120 chars,
// single line) to /output/entry.txt and verifies it with a sha256 read-back.
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";

const ENTRY =
  "You will meet a tall, dark stranger: a stack trace at 3 a.m. who already knows your password.";

const OUT_DIR = "/output";
const OUT_FILE = "/output/entry.txt";

function fail(message) {
  throw new Error(`gate failed: ${message}`);
}

function main() {
  // Gate: UTF-8 text, 1-120 characters, single line, not only whitespace.
  if (ENTRY.length < 1 || ENTRY.length > 120) {
    fail(`entry is ${ENTRY.length} chars, must be 1-120`);
  }
  if (ENTRY.trim().length === 0) fail("entry is only whitespace");
  if (/[\r\n]/.test(ENTRY)) fail("entry must be a single line");
  // Fail fast on invisible troublemakers: BOM, control chars, and a byte
  // length that could hide multi-byte surprises past the 120-char gate.
  if (ENTRY.charCodeAt(0) === 0xfeff) fail("entry starts with a BOM");
  if (/[\u0000-\u001f\u007f]/.test(ENTRY)) fail("entry contains control chars");
  const byteLen = Buffer.byteLength(ENTRY, "utf8");
  if (byteLen > 480) fail(`entry is ${byteLen} bytes, over the 480-byte sanity cap`);

  // Empty /output CONTENTS only — never remove the mounted /output dir itself.
  mkdirSync(OUT_DIR, { recursive: true });
  for (const name of readdirSync(OUT_DIR)) {
    rmSync(`${OUT_DIR}/${name}`, { recursive: true, force: true });
  }

  writeFileSync(OUT_FILE, ENTRY, "utf8");

  // Verify with a sha256 read-back: what was written is exactly the entry.
  const written = readFileSync(OUT_FILE, "utf8");
  if (written !== ENTRY) fail("read-back differs from entry");
  const digest = createHash("sha256").update(written, "utf8").digest("hex");
  const expected = createHash("sha256").update(ENTRY, "utf8").digest("hex");
  if (digest !== expected) fail("sha256 mismatch on read-back");
  console.log(`wrote ${OUT_FILE}: ${written.length} chars, sha256 ${digest}`);
}

main();
