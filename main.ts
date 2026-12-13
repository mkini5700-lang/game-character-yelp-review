import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// A Yelp review filed by the shopkeeper NPC, in three moves:
// the rating does the joking before any complaint; the habit names
// the player's sins concretely — the same skeleton, 17 deaths, the
// shop looted bare, AFK mid-boss; and the sting is the shopkeeper's
// own weary verdict, that he respawns every morning while the player
// never learns. One voice, one habit, one sting, nothing wasted.
const RATING = "One star.";
const HABIT =
  "He has died to the same skeleton 17 times, loots my shop bare, then goes AFK mid-boss.";
const STING = "I respawn every morning. He never learns.";

const BEATS = [RATING, HABIT, STING] as const;

function compose(): string {
  return BEATS.join(" ");
}

// The entry gate allows 1-199 characters of single-line UTF-8 text.
// This entry is 138 characters.
const MIN_CHARS = 1;
const MAX_CHARS = 199;

const ENTRY = compose();

function fail(message: string): never {
  console.error(`error: ${message}`);
  process.exit(1);
}

function count(haystack: string, needle: string): number {
  return haystack.split(needle).length - 1;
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
  if (line.includes("  ")) {
    fail("entry contains a double space");
  }
  // The three moves must appear once each, in rating-habit-sting
  // order, joined by exactly one space.
  for (const beat of BEATS) {
    if (count(line, beat) !== 1) {
      fail(`entry must contain each beat exactly once: ${beat}`);
    }
  }
  const positions = BEATS.map((beat) => line.indexOf(beat));
  if (!(positions[0] < positions[1] && positions[1] < positions[2])) {
    fail("entry beats are out of order");
  }
  // Yelp format: the star rating opens the review.
  if (!line.startsWith("One star.")) {
    fail("entry must open with the star rating");
  }
  // Concrete habits the brief names: respawn deaths and going AFK.
  if (!line.includes("same skeleton 17 times")) {
    fail("entry must name the concrete respawn-death habit");
  }
  if (!line.includes("AFK")) {
    fail("entry must name the concrete AFK habit");
  }
  // The character's voice: the shopkeeper, first person, put-upon.
  if (!line.includes("my shop")) {
    fail("entry must speak in the shopkeeper's voice");
  }
  if (!line.includes("I respawn")) {
    fail("entry must hold the sting: the NPC respawns, the player never learns");
  }
  // English only: no non-ASCII characters.
  if (/[^\x00-\x7F]/.test(line)) {
    fail("entry must be English ASCII text");
  }
  // Four sentences, in rating-habit-sting order: the Yelp shape,
  // locked so no beat can drift or duplicate.
  const terminators = (line.match(/\./g) ?? []).length;
  if (terminators !== 4) {
    fail(`entry must be four sentences, found ${terminators} periods`);
  }
  // Exactly two commas: the two pauses inside the habit beat, where
  // the death toll gives way to the looting, and the looting to the
  // AFK. No other beat pauses.
  if (count(line, ",") !== 2) {
    fail("entry must hold exactly two commas, inside the habit beat");
  }
}

function main(): void {
  validate(ENTRY);
  const dir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  mkdirSync(dir, { recursive: true });
  const target = join(dir, "entry.txt");
  writeFileSync(target, ENTRY, "utf8");
  if (readFileSync(target, "utf8") !== ENTRY) {
    fail("read-back mismatch: entry.txt does not hold the line");
  }
  console.log(`wrote ${ENTRY.length} chars to ${target}`);
}

main();
