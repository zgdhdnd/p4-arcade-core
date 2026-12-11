export declare const LIARS_DICE: {
    readonly minPlayers: 3;
    readonly maxPlayers: 6;
    readonly dicePerPlayer: 5;
};
export type Face = 1 | 2 | 3 | 4 | 5 | 6;
export declare const FACES: readonly Face[];
export declare const WILD: Face;
export interface Bid {
    quantity: number;
    face: Face;
}
export interface ChallengeResult {
    count: number;
    loser: 'bidder' | 'challenger';
}
export declare function rollDice(count: number, random?: () => number): Face[];
export declare function isHigherBid(bid: Bid, previousBid: Bid | null): boolean;
export declare function isLegalBid(bid: Bid, previousBid: Bid | null, diceInPlay: number): boolean;
export declare function lowestRaise(previousBid: Bid | null, diceInPlay: number): Bid | null;
export declare function countMatching(allDice: readonly Face[], face: Face): number;
export declare function resolveChallenge(bid: Bid, allDice: readonly Face[]): ChallengeResult;
