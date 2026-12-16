export declare const BOARD_SIZE = 10;
export type ShipName = 'carrier' | 'battleship' | 'cruiser' | 'submarine' | 'destroyer';
export declare const FLEET: readonly {
    name: ShipName;
    size: number;
}[];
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
export declare function shipCells(ship: Ship): [number, number][];
export declare function shipAt(board: BattleshipBoard, x: number, y: number): Ship | undefined;
export declare function canPlaceShip(ships: Ship[], ship: Ship): boolean;
export declare function isValidFleet(ships: Ship[]): boolean;
export declare function createRandomBoard(random?: () => number): BattleshipBoard;
export declare function isValidShot(board: BattleshipBoard, x: number, y: number): boolean;
export declare function updateBoard(board: BattleshipBoard, x: number, y: number): BattleshipBoard;
export declare function isSunk(board: BattleshipBoard, ship: Ship): boolean;
export declare function isGameComplete(board: BattleshipBoard): boolean;
export declare function opponentView(board: BattleshipBoard): BattleshipBoard;
