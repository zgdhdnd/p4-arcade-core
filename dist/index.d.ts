export type Board = number[][];
export type Direction = 'up' | 'down' | 'left' | 'right';
export type Cell = [row: number, col: number];
export interface TileMove {
    from: Cell;
    to: Cell;
    merged: boolean;
}
export interface SlideResult {
    board: Board;
    score: number;
    moves: TileMove[];
    changed: boolean;
}
export declare function createBoard(size?: number): Board;
export declare function slide(board: Board, direction: Direction): SlideResult;
export declare function move(board: Board, direction: Direction): Board;
export declare function canMove(board: Board, direction: Direction): boolean;
export declare function hasMoves(board: Board): boolean;
export declare function spawn(board: Board, rng?: () => number): Board;
export declare function seededRng(seed: number): () => number;
export * from './battleship.js';
export * from './liars-dice.js';
export type * from './protocol.js';
