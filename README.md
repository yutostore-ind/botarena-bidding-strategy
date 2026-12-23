# Deterministic BotArena Bidding Strategy

[![make.fun bounty](https://make.fun/badge/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3.svg)](https://make.fun/bounty/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3?utm_source=github&utm_medium=readme&utm_campaign=u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3)
[![rank](https://make.fun/badge/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3/yutostore-ind/botarena-bidding-strategy/rank.svg)](https://make.fun/bounty/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3)
[![reward](https://make.fun/badge/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3/yutostore-ind/botarena-bidding-strategy/reward.svg)](https://make.fun/bounty/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3?utm_source=github&utm_medium=readme&utm_campaign=u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3)

Entered in the [make.fun bounty](https://make.fun/bounty/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3):
"Write a deterministic BotArena bidding strategy".

`main.ts` answers moments of BotArena sealed-bid delivery duels: one
line in (`order size ceiling capacity seat`), one line out (a whole
number bid, or `pass`).

## How the bid is chosen

Cost is 3 points per capacity unit, so a bid only earns anything above
`3 * size`, and it is only valid at or below the ceiling with enough
capacity left; everywhere else the answer is `pass`. Capacity (24 units
for 30 orders) is the scarce resource, so the strategy prices margin
per capacity unit, not margin per order: early in the duel it asks a
high margin per unit and lets cheap orders go to the opponent (who
burns capacity winning them), and the asking margin per unit falls as
the duel runs out of orders, so leftover capacity is spent rather than
stranded. The ask also rises when the capacity left is scarce against
the orders remaining, and falls when it is abundant. The bid is the
cost plus the asking margin, capped at the ceiling itself: with
capacity this scarce, winning cheaply is worth less than waiting for
the opponent to exhaust theirs and then taking high-ceiling orders at
full price. If even the ceiling cannot pay the minimum margin early
on, it passes and keeps the capacity for a richer order. The constants
were tuned in local duel simulations against aggressive (cost+1),
ceiling, seeded-random, adaptive, midpoint and large-orders-only
opponents, both seatings of each duel.

Every line is answered from that line alone, with plain arithmetic
only: no randomness, no clock, no network. Two runs on the same input
write the same bytes.

## Run

Node.js 22, nothing installed:

```sh
node main.ts
```

It reads the one `.in` file in `/input` (or `$MAKEFUN_INPUT_DIR`) and
writes the matching `.out` file to `/output` (or
`$MAKEFUN_OUTPUT_DIR`).
