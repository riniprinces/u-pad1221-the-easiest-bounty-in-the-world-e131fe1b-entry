// The Easiest Bounty in the World
// ===============================
// Entry: one word — "syzygy".
//
// The choice
// -----------
// Syzygy is the alignment of three celestial bodies in a straight line:
// the sun, the moon and the earth at an eclipse. It earns its place
// against the judge's criteria in this order:
//
//   1. It is exactly one word — a real dictionary word, letters only.
//   2. It lands in one breath. Its meaning is a rare cosmic alignment,
//      and its shape is arresting: three y's packed into six letters,
//      a word that looks as strange as the event it names.
//   3. It carries charge. It is not filler; it names something vast
//      and exact happening far above us.
//   4. It is fresh. It is not the first word anyone reaches for —
//      no serendipity, no petrichor — and most readers have never
//      seen it standing alone.
//   5. It stands alone. No explanation or context is needed for it
//      to hit; the word itself does the work.
//
// How this program works
// ----------------------
// The word is assembled from three named letter-groups (onset, nucleus,
// coda), validated piece by piece against the competition gate, written
// to /output/entry.txt with no trailing newline, and then read back and
// re-checked so the file on disk is proven to hold exactly the one word.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

const OUTPUT_PATH = "/output/entry.txt";
const GATE_MIN_LENGTH = 1;
const GATE_MAX_LENGTH = 280;

// The word, in three named parts: "sy" + "zy" + "gy" = "syzygy".
const WORD_PARTS = {
  onset: "sy",
  nucleus: "zy",
  coda: "gy",
} as const;

function buildWord(parts: typeof WORD_PARTS): string {
  const assembled = [parts.onset, parts.nucleus, parts.coda].join("");
  if (assembled.length === 0) {
    throw new Error("Word parts assembled to an empty string.");
  }
  return assembled;
}

// Every gate rule, checked separately so a failure names its own cause.
function validateWord(word: string): string[] {
  const problems: string[] = [];
  if (word.length < GATE_MIN_LENGTH) {
    problems.push(`too short: ${word.length} characters (minimum ${GATE_MIN_LENGTH})`);
  }
  if (word.length > GATE_MAX_LENGTH) {
    problems.push(`too long: ${word.length} characters (maximum ${GATE_MAX_LENGTH})`);
  }
  if (word.trim().length === 0) {
    problems.push("blank or only whitespace");
  }
  if (/\s/.test(word)) {
    problems.push("contains whitespace — more than one word, or a line break");
  }
  if (!/^[A-Za-z]+$/.test(word)) {
    problems.push("contains characters other than letters");
  }
  if (word.split(/\s+/).filter(Boolean).length !== 1) {
    problems.push("is not exactly one word");
  }
  return problems;
}

function writeEntry(word: string): void {
  mkdirSync("/output", { recursive: true });
  // No trailing newline: the file holds the word, byte for byte.
  writeFileSync(OUTPUT_PATH, word, "utf8");
}

function verifyWritten(word: string): void {
  const onDisk = readFileSync(OUTPUT_PATH, "utf8");
  if (onDisk !== word) {
    throw new Error(
      `Written file does not match the word: disk holds ${JSON.stringify(onDisk)}`,
    );
  }
  const problems = validateWord(onDisk);
  if (problems.length > 0) {
    throw new Error(`Written file fails the gate: ${problems.join("; ")}`);
  }
}

const word = buildWord(WORD_PARTS);
const problems = validateWord(word);
if (problems.length > 0) {
  throw new Error(`Chosen word fails the gate: ${problems.join("; ")}`);
}

writeEntry(word);
verifyWritten(word);

console.log(`Wrote one word (${word.length} characters): ${word}`);
