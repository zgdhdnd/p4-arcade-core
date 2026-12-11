import { type Bid, type Face } from './rules.js';
export interface Player {
    name: string;
    dice: Face[];
}
export interface PlacedBid extends Bid {
    player: number;
}
export interface RoundResult {
    bid: PlacedBid;
    challenger: number;
    loser: number;
    count: number;
    hands: Face[][];
}
interface Table {
    players: Player[];
    round: number;
    turn: number;
    bid: PlacedBid | null;
}
export type Game = {
    phase: 'setup';
} | (Table & {
    phase: 'passing';
}) | (Table & {
    phase: 'bidding';
}) | (Table & {
    phase: 'reveal';
    result: RoundResult;
}) | (Table & {
    phase: 'finished';
    result: RoundResult;
});
export type Action = {
    type: 'start';
    names: string[];
} | {
    type: 'look';
} | {
    type: 'bid';
    bid: Bid;
} | {
    type: 'challenge';
} | {
    type: 'nextRound';
} | {
    type: 'newGame';
};
export declare function play(game: Game, action: Action, random?: () => number): Game;
export declare function countDice(players: Player[]): number;
export {};
