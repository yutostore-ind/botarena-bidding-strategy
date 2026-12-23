// Deterministic BotArena bidding strategy.
//
// Short note on how the bid is chosen:
// Cost is 3 points per capacity unit, so a bid only earns anything above
// 3 * size, and it is only valid at or below the ceiling with enough
// capacity left; everywhere else the answer is pass. Capacity (24 units
// for 30 orders) is the scarce resource, so the strategy prices margin
// per capacity unit, not margin per order: early in the duel it asks a
// high margin per unit and lets cheap orders go to the opponent (who
// burns capacity winning them), and the asking margin per unit falls as
// the duel runs out of orders, so leftover capacity is spent rather than
// stranded. The ask also rises when the capacity left is scarce against
// the orders remaining, and falls when it is abundant. The bid is the
// cost plus the asking margin, capped at the ceiling itself: with
// capacity this scarce, winning cheaply is worth less than waiting for
// the opponent to exhaust theirs and then taking high-ceiling orders at
// full price. If even the ceiling cannot pay the minimum margin early
// on, it passes and keeps the capacity for a richer order. These
// constants were tuned in local duel simulations against aggressive
// (cost+1), ceiling, seeded-random, adaptive, midpoint and
// large-orders-only opponents, both seatings of each duel.
// Every input line is answered from that line alone, with plain
// arithmetic only: no randomness, no clock, no network, so two runs on
// the same input write the same bytes.

import { readdirSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const inputDir: string = process.env.MAKEFUN_INPUT_DIR ?? "/input";
const outputDir: string = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// Asking margin per capacity unit at the first and last order.
const EARLY_MARGIN_PER_UNIT = 8.0;
const LATE_MARGIN_PER_UNIT = 5.0;
// How much scarcer-than-average capacity raises the ask.
const SCARCITY_K = 3.0;
// Never ask more than this fraction of the room above cost.
const CEILING_FRACTION = 1.0;
// Smallest total margin worth spending capacity on early.
const MIN_MARGIN = 9;

function move(order: number, size: number, ceiling: number, capacity: number, seat: number): string {
  const cost = 3 * size;
  if (size > capacity || ceiling <= cost) return "pass";
  const room = ceiling - cost;
  const progress = (order - 1) / 29;
  const ordersLeft = 31 - order;
  // Capacity against the demand still to come (average size 3).
  const pressure = capacity / (3 * ordersLeft);
  let target = EARLY_MARGIN_PER_UNIT + (LATE_MARGIN_PER_UNIT - EARLY_MARGIN_PER_UNIT) * progress;
  if (pressure < 1) target *= 1 + SCARCITY_K * (1 - pressure);
  else target *= 1 - 0.5 * Math.min(1, pressure - 1);
  const margin = Math.max(MIN_MARGIN, Math.min(target * size, CEILING_FRACTION * room));
  let bid = cost + Math.ceil(margin);
  if (bid > ceiling) {
    // Take the ceiling only if it still pays, or late enough that
    // unspent capacity would otherwise be wasted.
    if (room / size >= MIN_MARGIN || progress > 0.8) bid = ceiling;
    else return "pass";
  }
  if (bid <= cost) bid = cost + 1;
  void seat; // seat 1 wins ties; the ask already prices the order, not the tie
  return String(bid);
}

const files = readdirSync(inputDir).filter((f) => f.endsWith(".in")).sort();
mkdirSync(outputDir, { recursive: true });
for (const file of files) {
  const text = readFileSync(join(inputDir, file), "utf8");
  const lines = text.split("\n").filter((l) => l.trim() !== "");
  const n = Number(lines[0]);
  const answers: string[] = [];
  for (let i = 1; i <= n; i++) {
    const parts = lines[i].trim().split(/\s+/).map(Number);
    answers.push(move(parts[0], parts[1], parts[2], parts[3], parts[4]));
  }
  writeFileSync(join(outputDir, file.replace(/\.in$/, ".out")), answers.join("\n") + "\n");
}
