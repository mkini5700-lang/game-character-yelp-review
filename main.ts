import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The review is built from three beats, each a named constant:
// - the rating: one star, doing part of the joking before a word of
//   complaint (the Yelp format working for the line);
// - the habit: the player's concrete sins, named twice over — dying to
//   the same skeleton 17 times, looting the shop bare, going AFK
//   mid-boss (the brief's respawn-death and AFK habits, specific);
// - the sting: the shopkeeper's own weary verdict — he respawns every
//   morning, the player never learns. The pettiness is the character's:
//   an NPC who has watched this hero fail forever and files a review.
// One concrete habit, one voice, one sting, nothing wasted.
const RATING_BEAT = "One star.";
const HABIT_BEAT =
  "He has died to the same skeleton 17 times, loots my shop bare, then goes AFK mid-boss.";
const STING_BEAT = "I respawn every morning. He never learns.";

function buildLine(): string {
  return `${RATING_BEAT} ${HABIT_BEAT} ${STING_BEAT}`;
}

// Entry gate: /output/entry.txt must be UTF-8 text of 1 to 199
// characters, not only white space. This line is 138 chars.
const MIN_CHARS = 1;
const MAX_CHARS = 199;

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
  if (!line.startsWith(`${RATING_BEAT} ${HABIT_BEAT} ${STING_BEAT}`)) {
    fail("entry beats did not compose cleanly");
  }
  if (line.includes("  ")) {
    fail("entry contains a double space");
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
  const positions = [RATING_BEAT, HABIT_BEAT, STING_BEAT].map((b) =>
    line.indexOf(b),
  );
  if (!(positions[0] < positions[1] && positions[1] < positions[2])) {
    fail("entry beats are out of order");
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
