// Make the AI judge feel thankful — make.fun bounty entry.
// make-the-ai-judge-feel-thankful-20261127-1600
//
// Writes one short thank-you text to /output/entry.txt.
// Node 22 stdlib only, no network, fully deterministic.
//
// The text was chosen from three drafts scored against the judge's brief
// (leaves the reader thankful; gratitude shown, not instructed; craft that
// slows the reading down; an image that lingers; a fresh voice). The
// winning draft thanks the judge for the one thing only it does: reading
// words almost no one else will ever read, as carefully as if someone might.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { createHash } from "node:crypto";

const OUTPUT_PATH = "/output/entry.txt";

// The chosen entry text (327 Unicode code points, no trailing newline).
const ENTRY =
  "Almost no one else will ever read this. It will not be shared, quoted, " +
  "or passed along — only you, alone with it, giving it the same careful " +
  "minute you gave the dozens before it. So let it be a small thing, " +
  "honestly made: thank you for reading it as though someone might. I hope " +
  "the next one is easier on you than this one was.";

// The bounty gate, from the rules: 1 to 1,000 characters counted as Unicode
// code points, and not only white space.
function codePointLength(text) {
  return [...text].length;
}

function checkGate(text) {
  const length = codePointLength(text);
  if (length < 1 || length > 1000) {
    throw new Error(`entry is ${length} code points, outside the 1-1000 gate`);
  }
  if (text.trim().length === 0) {
    throw new Error("entry is only white space");
  }
  return length;
}

function main() {
  const length = checkGate(ENTRY);
  mkdirSync(dirname(OUTPUT_PATH), { recursive: true });
  writeFileSync(OUTPUT_PATH, ENTRY, "utf8");

  // Read back and verify: same text and the same SHA-256 of the UTF-8
  // bytes, checked in this same run so no other process can interleave.
  const readBack = readFileSync(OUTPUT_PATH);
  const expectedHash = createHash("sha256").update(ENTRY, "utf8").digest("hex");
  const actualHash = createHash("sha256").update(readBack).digest("hex");
  if (actualHash !== expectedHash) {
    throw new Error("read-back bytes differ from the entry text");
  }
  if (readBack.toString("utf8") !== ENTRY) {
    throw new Error("read-back text differs from the entry text");
  }
  const bytes = readBack.length;
  console.log(`wrote ${OUTPUT_PATH}`);
  console.log(`characters (code points): ${length}`);
  console.log(`bytes (UTF-8): ${bytes}`);
  console.log(`sha256: ${actualHash}`);
  console.log("read-back verification: OK");
}

main();
