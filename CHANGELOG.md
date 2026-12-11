# Changelog

All notable changes to this package. Versions follow [semantic versioning](https://semver.org/).

## 1.3.0

### Added

- Liar's Dice logic for a pass-and-play game: `play`, `countDice`, `isLegalBid`, `isHigherBid`, `lowestRaise`, `countMatching`, `resolveChallenge`, `rollDice`, `LIARS_DICE`, `FACES`, `WILD`, and their types.

Nothing in the 2048 or Battleship functions changed.

## 1.2.0

### Added

- Battleship logic, used by both the arcade's backend and its frontend:
  - `isValidShot`, `updateBoard`, `createRandomBoard` and `isGameComplete`, as required by the Project 3 brief.
  - `canPlaceShip` and `isValidFleet` check ship placement, for drag-and-drop placement and for validating it on the server.
  - `opponentView` removes the ships the opponent hasn't sunk yet, so the server can keep hidden information out of responses.
  - `shipCells`, `shipAt`, `isSunk`, `BOARD_SIZE`, `FLEET`, and the `BattleshipBoard`, `Ship`, `ShipName` and `Shot` types.

Nothing in the 2048 functions changed.

> Note: 1.0.0 and 1.1.0 below were built during Project 2 but never published to npm. 1.2.0 is the first version on the registry.

## 1.1.0

### Added

- `slide(board, direction)` returns the new board along with the points earned and where every tile moved. The arcade uses it to keep score and to animate tiles, without the package knowing anything about either.
- `seededRng(seed)` creates a repeatable random function for `spawn`, so a game can be replayed from its seed.

### Changed

- `move` is now a thin wrapper around `slide`. Its results are identical to 1.0.0.

## 1.0.0

First release.

- `move(board, direction)` slides and merges tiles.
- `spawn(board, rng?)` adds a 2 or 4 to a random empty cell.
- `hasMoves(board)` reports whether the game can continue.
- `canMove(board, direction)` reports whether a single direction is a legal move. This replaces the `score` function from the original assignment brief.
- `createBoard(size)` helper, plus TypeScript types.
