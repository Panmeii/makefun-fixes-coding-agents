// One Sentence That Fixes Coding Agents — make.fun entry.
// A program that writes one system prompt line for AI coding agents to
// /output/entry.txt (or $MAKEFUN_OUTPUT_DIR/entry.txt).
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

export const SENTENCE =
  "Before using any API, check it against the installed library's real docs or source, then run the tests and report failures instead of declaring done.";

// Original verification gate: the line must be one paste-ready system prompt
// instruction, strictly under 200 characters, naming a concrete check (verify
// the call against the real library) and closing the loop the agent would
// otherwise skip (run the tests, report failures, never declare done blind).
export function verifyGate(line: string): string[] {
  const problems: string[] = [];
  if (line.length < 1 || line.length >= 200) {
    problems.push(`length ${line.length} is outside 1-199 characters`);
  }
  if (line.trim() !== line || line.trim().length === 0) {
    problems.push("line must not be blank or padded with whitespace");
  }
  // The entry is one sentence on one line: a stray newline would break the
  // gate's 1-199 character text and the judge's side-by-side read.
  if (/[\r\n]/.test(line)) {
    problems.push("entry must be a single line, no line breaks");
  }
  // No links and no wallet-like addresses: the sentence must be plain
  // instruction text, nothing to click or pay.
  if (/https?:\/\/|www\./i.test(line)) {
    problems.push("entry must not contain a link");
  }
  if (/\b[1-9A-HJ-NP-Za-km-z]{32,44}\b/.test(line)) {
    problems.push("entry must not contain a wallet-like address");
  }
  // It must end as a complete sentence.
  if (!/[.!?]$/.test(line)) {
    problems.push("line must end with terminal punctuation");
  }
  // It must name the failure it fixes: verifying the call against the real
  // library, not from memory.
  const lower = line.toLowerCase();
  if (!lower.includes("docs") && !lower.includes("source")) {
    problems.push("never names checking against the real docs or source");
  }
  // It must close the verification loop: run the tests and report failures.
  if (!lower.includes("test")) {
    problems.push("never closes the loop by running the tests");
  }
  if (!lower.includes("report") && !lower.includes("failure")) {
    problems.push("never requires reporting failures instead of declaring done");
  }
  return problems;
}

const problems = verifyGate(SENTENCE);
if (problems.length > 0) {
  for (const p of problems) console.error(`verifyGate: ${p}`);
  process.exit(1);
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
const outPath = join(outDir, "entry.txt");
writeFileSync(outPath, SENTENCE, "utf8");

// Revision: verify what was actually written — read the file back and run
// the full gate on the written text, so a partial or altered write can
// never pass silently on the strength of the in-memory check alone.
const written = readFileSync(outPath, "utf8");
if (written !== SENTENCE) {
  console.error("verifyGate: written output differs from the verified sentence");
  process.exit(1);
}
const writtenProblems = verifyGate(written);
if (writtenProblems.length > 0) {
  for (const p of writtenProblems) console.error(`verifyGate: ${p}`);
  process.exit(1);
}
console.log(SENTENCE);
