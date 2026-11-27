// Funniest Autocorrect Fail — make.fun entry.
// Writes one single original line to /output/entry.txt
// (or $MAKEFUN_OUTPUT_DIR/entry.txt). Deterministic, no network.
//
// The line: I texted my mom "I miss you so much" — autocorrect sent
// "I miss you so mulch." She mailed me a bag of mulch. Happy Mother's Day.
// One real-looking slip (much -> mulch), a concrete escalation (Mom mails
// the mulch back), and a 3-word kicker. No explanation of the joke.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const ENTRY = `I texted my mom 'I miss you so much' — autocorrect sent 'I miss you so mulch.' She mailed me a bag of mulch. Happy Mother's Day.`;

// Kit gate: /output/entry.txt must be UTF-8 text of 1-199 characters,
// not only white space. This competition adds: one line, a single
// autocorrect fail, nothing else. Fail loudly instead of writing an
// entry the judge would reject.
const len = [...ENTRY].length;
const isSingleLine = !ENTRY.includes("\n");
if (len < 1 || len > 199 || ENTRY.trim().length === 0 || !isSingleLine) {
  console.error(
    `Entry rejected by local gate: ${len} chars, single line: ${isSingleLine} (must be one line, 1-199 chars, non-blank).`,
  );
  process.exit(1);
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
const outPath = join(outDir, "entry.txt");
writeFileSync(outPath, ENTRY, "utf8");
// Read back what was written: a partial or empty write must fail loudly
// instead of submitting a blank entry the judge would reject. The read-back
// must also be exactly one line with no leading/trailing whitespace, or the
// entry the judge reads is not the entry we gated above.
const written = readFileSync(outPath, "utf8");
if (written !== ENTRY || written.split("\n").length !== 1 || written !== written.trim()) {
  console.error(
    `Entry mismatch after write: expected ${JSON.stringify(ENTRY)}, got ${JSON.stringify(written)}.`,
  );
  process.exit(1);
}
console.log(`Wrote ${[...ENTRY].length} characters to ${outPath} (verified)`);
