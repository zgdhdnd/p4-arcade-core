/**
 * Pure game logic for Battleship. A board belongs to one player: it holds
 * that player's ships and every shot the opponent has fired at them.
 * x is the column and y is the row, both from 0 to 9.
 */
export declare const BOARD_SIZE = 10;
export type ShipName = 'carrier' | 'battleship' | 'cruiser' | 'submarine' | 'destroyer';
export declare const FLEET: readonly {
    name: ShipName;
    size: number;
}[];
/** A ship starts at (x, y) and runs right if horizontal, otherwise down. */
export interface Ship {
    name: ShipName;
    size: number;
    x: number;
    y: number;
    horizontal: boolean;
}
export interface Shot {
    x: number;
    y: number;
    hit: boolean;
}
export interface BattleshipBoard {
    ships: Ship[];
    shots: Shot[];
}
/** Lists the [x, y] squares a ship covers. */
export declare function shipCells(ship: Ship): [number, number][];
/** Returns the ship covering (x, y), if there is one. */
export declare function shipAt(board: BattleshipBoard, x: number, y: number): Ship | undefined;
/**
 * Returns true if `ship` fits on the board without overlapping the others.
 * A ship with the same name in `ships` is ignored, so this also checks moving a ship.
 */
export declare function canPlaceShip(ships: Ship[], ship: Ship): boolean;
/** Returns true if `ships` is exactly the five-ship fleet, legally placed. */
export declare function isValidFleet(ships: Ship[]): boolean;
/** Returns a board with all five ships placed randomly and no shots fired. */
export declare function createRandomBoard(random?: () => number): BattleshipBoard;
/** Returns true if (x, y) is on the board and hasn't been fired at yet. */
export declare function isValidShot(board: BattleshipBoard, x: number, y: number): boolean;
/** Returns a new board with a shot at (x, y) recorded as a hit or a miss. */
export declare function updateBoard(board: BattleshipBoard, x: number, y: number): BattleshipBoard;
/** Returns true when every square of the ship has been hit. */
export declare function isSunk(board: BattleshipBoard, ship: Ship): boolean;
/** Returns true when no ships remain afloat. */
export declare function isGameComplete(board: BattleshipBoard): boolean;
/**
 * What the opponent is allowed to see of a board: every shot, but only the
 * ships that have been sunk. Use it to keep hidden ships out of API responses.
 */
export declare function opponentView(board: BattleshipBoard): BattleshipBoard;
