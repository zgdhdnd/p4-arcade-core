# @jakechen/arcade-core

Pure game logic for **2048**, **Battleship** and **Liar's Dice**, with no framework and no DOM. Functions never change their inputs, so the package runs the same in Node, in the browser, or inside any UI framework.

It powers The Arcade, my course site. Battleship and Liar's Dice use the same functions on the server (arcade-api) and in the browser. The package also holds the types of the Liar's Dice socket messages, so the two sides can't disagree about them.

## Install

```bash
npm install @jakechen/arcade-core
```

## 2048

```js
import { createBoard, spawn, move, canMove, hasMoves } from '@jakechen/arcade-core';

let board = spawn(spawn(createBoard()));   // a 4×4 board with two starting tiles

if (canMove(board, 'left')) {
  board = move(board, 'left');             // slide and merge
  board = spawn(board);                    // a new 2 or 4 appears
}

if (!hasMoves(board)) console.log('Game over');
```

A board is an array of rows, and `0` means an empty cell:

```js
move([[2, 2, 2, 2], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]], 'left');
// → [[4, 4, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]]
```

### 2048 API

| Function | Returns |
| --- | --- |
| `move(board, direction)` | A new board with every tile slid as far as it goes and equal neighbours merged once each. |
| `spawn(board, rng?)` | A new board with a 2 (90%) or 4 (10%) in a random empty cell. `rng` defaults to `Math.random`. |
| `hasMoves(board)` | `true` if any direction would still change the board, `false` when the game is over. |
| `canMove(board, direction)` | `true` if moving in that direction would change the board. |
| `slide(board, direction)` | `{ board, score, moves, changed }`: the new board, points earned from merges, and where each tile went (`{ from, to, merged }`). Useful for scoring and animation. |
| `seededRng(seed)` | A repeatable random function to pass to `spawn`, so the same seed gives the same spawns. |
| `createBoard(size = 4)` | An empty `size × size` board. |

`direction` is one of `'up'`, `'down'`, `'left'` or `'right'`. Types (`Board`, `Direction`, `Cell`, `SlideResult`, `TileMove`) ship with the package.

### Rules it follows

- Merging is once per tile per move: `2 2 2 2` becomes `4 4`, and `4 4 8` becomes `8 8`.
- Tiles closest to the wall merge first: `2 2 2` moved left is `4 2`, moved right is `2 4`.
- Inputs are never changed, and nothing is read from or written to anything outside the arguments.

### Repeatable games

```js
import { seededRng, spawn, createBoard } from '@jakechen/arcade-core';

const rng = seededRng(2048);
const board = spawn(spawn(createBoard(), rng), rng);   // same two tiles every time
```

`spawn` calls `rng` exactly twice when there is room (once for the cell, once for the value) and not at all on a full board.

## Battleship

```js
import { createRandomBoard, isValidShot, updateBoard, isGameComplete, opponentView } from '@jakechen/arcade-core';

let board = createRandomBoard();          // five ships placed randomly, no shots yet

if (isValidShot(board, 3, 7)) {
  board = updateBoard(board, 3, 7);       // records a hit or a miss on a new board
}

isGameComplete(board);                    // true once every ship is sunk
opponentView(board);                      // the same board with unsunk ships removed
```

A Battleship board belongs to one player. It holds that player's ships and every shot fired at them:

```js
{
  ships: [{ name: 'carrier', size: 5, x: 0, y: 0, horizontal: true }, /* …four more */],
  shots: [{ x: 3, y: 7, hit: false }]
}
```

`x` is the column and `y` the row, both from 0 to 9. A ship starts at `(x, y)` and runs right if `horizontal`, otherwise down.

### Battleship API

| Function | Returns |
| --- | --- |
| `isValidShot(board, x, y)` | `true` if that square is on the board and hasn't been fired at yet. |
| `updateBoard(board, x, y)` | A **new** board with the shot recorded as a hit or a miss. Throws a `RangeError` for an invalid shot. |
| `createRandomBoard(random = Math.random)` | A board with the five ships (carrier 5, battleship 4, cruiser 3, submarine 3, destroyer 2) placed randomly, horizontally or vertically, never overlapping or off the board. Pass `seededRng(n)` for repeatable layouts. |
| `isGameComplete(board)` | `true` when no ships remain afloat. |
| `isSunk(board, ship)` | `true` when every square of that ship has been hit. |
| `shipAt(board, x, y)` | The ship covering that square, if any. |
| `shipCells(ship)` | The `[x, y]` squares a ship covers. |
| `canPlaceShip(ships, ship)` | `true` if the ship fits without overlapping the others. A ship with the same name is ignored, so this also checks moving a ship. |
| `isValidFleet(ships)` | `true` for exactly the five ships, each placed legally. Use it to check a player's own placement. |
| `opponentView(board)` | What the opponent may see: every shot, but only the sunk ships. |

`BOARD_SIZE` (10) and `FLEET` are exported too, along with the types `BattleshipBoard`, `Ship`, `ShipName` and `Shot`.

## Liar's Dice

```ts
import { rollDice, isHigherBid, countMatching, resolveChallenge } from '@jakechen/arcade-core';

rollDice(5, Math.random);                                              // → [3, 1, 6, 3, 2]
isHigherBid({ quantity: 3, face: 5 }, { quantity: 3, face: 4 });       // → true
countMatching([3, 1, 6, 3, 2], 3);                                     // → 3, because the 1 is wild
resolveChallenge({ quantity: 4, face: 3 }, [3, 1, 6, 3, 2]);
// → { count: 3, loser: 'bidder' }
```

### Liar's Dice API

| Function | Returns |
| --- | --- |
| `rollDice(count, random)` | `count` dice from 1 to 6. The random function is passed in, so the same one gives the same dice. |
| `isHigherBid(bid, previousBid)` | `true` if the bid raises the last one: more dice, or the same number of a higher face. `previousBid` is `null` for the first bid. |
| `isLegalBid(bid, previousBid, diceInPlay)` | The same, and the bid isn't more than the dice on the table. |
| `lowestRaise(previousBid, diceInPlay)` | The smallest legal bid, or `null` if the last one can't be raised. |
| `countMatching(allDice, face)` | How many dice count towards that face. Ones are wild. |
| `resolveChallenge(bid, allDice)` | `{ count, loser }`, where `loser` is `'bidder'` or `'challenger'`. |

### Socket messages

`ClientMessage` is every message a browser may send, and `ServerMessage` is every message the server may send. Both are unions told apart by `type`, so TypeScript can check that each one is handled:

```ts
import type { ServerMessage } from '@jakechen/arcade-core';

function receive(message: ServerMessage) {
  switch (message.type) {
    case 'state': return showRoom(message.payload);
    case 'error': return showError(message.payload.message);
    case 'authenticated':
    case 'pong': return;
    default: message satisfies never;   // fails to compile if a message is missing above
  }
}
```

The arcade-api README explains what each message means.

## Develop

```bash
npm install
npm test           # compiles src/ to dist/ with tsc, then runs node:test against dist/
npm run typecheck  # tsc --noEmit
```

The source is TypeScript in `src/`. Tests import the compiled `dist/` files so they check exactly what gets published.

## Credits

`seededRng` uses mulberry32, a public-domain generator by Tommy Ettinger.

## License

MIT
