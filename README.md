# arcade-core (presentation version)

The rules of Liar's Dice in TypeScript, with no framework and no page. The `arcade` folder next to this one is the page that uses it.

This isn't the `@jakechen/arcade-core` from Project 4. It is marked `private`, so it can't be published over that one by mistake.

## Run it

Requires Node 22.18 or newer.

```bash
npm install
npm test
```

| Command | What it does |
| --- | --- |
| `npm run build` | Compiles `src/` to JavaScript and `.d.ts` types in `dist/` |
| `npm test` | Builds, tests the rules, and plays 200 random games |
| `npm run typecheck` | `tsc --noEmit` |

## What's in it

| File | What it does |
| --- | --- |
| `src/rules.ts` | `rollDice`, `isHigherBid`, `countMatching`, `resolveChallenge`, plus `isLegalBid` and `lowestRaise` |
| `src/game.ts` | `play(game, action)`: takes a game and a move, and returns the new game |
| `src/index.ts` | Exports both |

Every function is pure: it never changes what it's given. `play` checks every rule, so a move that breaks one throws an error, whatever the page allowed.

## Rules

- Three to six players, with five dice each. Everyone rolls at the start of every round.
- Ones are wild: they count as every face. A bid on ones counts only ones.
- Each bid must be more dice, or the same number of a higher face. It can't be more than the dice on the table.
- Calling liar reveals all the dice. If there are at least as many as the bid, the challenger loses a die. If not, the bidder does.
- The loser starts the next round, or the next player still in if they're out. The last player with dice wins.

## TypeScript

- `Action` is every move a player can make, and `Game` is every state the game can be in. Both are unions: `type` tells the actions apart, and `phase` tells the states apart.
- After checking `game.phase === 'reveal'`, TypeScript knows there is a `result`. Before that, using it doesn't compile.
- The `switch` in `play` ends with `action satisfies never`, so forgetting to handle a move doesn't compile either.

## Credits

Much of the code was written with help from Claude Code (Anthropic).
