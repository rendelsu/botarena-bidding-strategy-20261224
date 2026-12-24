// Deterministic BotArena bidding strategy.
//
// How it chooses a bid: capacity is the scarce resource in a duel
// (24 units against 30 orders averaging 3 units each), so a unit spent
// cheaply early cannot be sold dearly later. The strategy therefore
// reserves capacity for maximum-margin wins and bids the order's price
// ceiling, except from seat 2, which loses equal bids to seat 1 and so
// bids one point under the ceiling to win the tie it would otherwise
// lose. Only when the capacity left could take every remaining order at
// its maximum size (capacity >= 5 * orders left, counting this one) is
// capacity no longer scarce; then it bids one above cost to win volume
// instead of leaving units unused. It passes exactly when no valid bid
// exists: the order is larger than the capacity left, or the ceiling
// is not above the cost of 3 points per capacity unit. Every answer is
// computed only from that moment's own line, with no randomness, clock
// or state carried between lines, so two runs write identical bytes.
const fs = require("node:fs");
const path = require("node:path");

process.umask(0o022);

const inputDir = process.env.MAKEFUN_INPUT_DIR || "/input";
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";

const inputName = fs
  .readdirSync(inputDir)
  .filter((name) => name.endsWith(".in"))
  .sort()[0];
const text = fs.readFileSync(path.join(inputDir, inputName), "utf8");
const lines = text.split("\n").filter((line) => line.trim() !== "");
const count = Number(lines[0]);
const answers = [];

for (let i = 1; i <= count; i++) {
  const parts = lines[i].trim().split(/\s+/).map(Number);
  const order = parts[0];
  const size = parts[1];
  const ceiling = parts[2];
  const capacity = parts[3];
  const seat = parts[4];
  const cost = 3 * size;
  if (size > capacity || ceiling <= cost) {
    answers.push("pass");
    continue;
  }
  const ordersLeft = Math.max(1, 31 - order);
  let bid;
  if (capacity >= 5 * ordersLeft) {
    bid = cost + 1;
  } else if (seat === 2) {
    bid = ceiling - 1;
  } else {
    bid = ceiling;
  }
  if (bid <= cost) bid = cost + 1;
  if (bid > ceiling) bid = ceiling;
  answers.push(String(bid));
}

fs.mkdirSync(outputDir, { recursive: true, mode: 0o755 });
const outputName = inputName.replace(/\.in$/, ".out");
const outputPath = path.join(outputDir, outputName);
fs.writeFileSync(outputPath, answers.join("\n") + "\n");
fs.chmodSync(outputPath, 0o644);
