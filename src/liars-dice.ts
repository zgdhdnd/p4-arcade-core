export const LIARS_DICE = { minPlayers: 3, maxPlayers: 6, dicePerPlayer: 5 } as const;

export type Face = 1 | 2 | 3 | 4 | 5 | 6;

export const FACES: readonly Face[] = [1, 2, 3, 4, 5, 6];

export const WILD: Face = 1;

export interface Bid {
	quantity: number;
	face: Face;
}

export interface ChallengeResult {
	count: number;
	loser: 'bidder' | 'challenger';
}

export function rollDice(count: number, random: () => number = Math.random): Face[] {
	return Array.from({ length: count }, () => FACES[Math.floor(random() * FACES.length)]);
}

export function isHigherBid(bid: Bid, previousBid: Bid | null): boolean {
	if (!previousBid) return true;
	if (bid.quantity !== previousBid.quantity) return bid.quantity > previousBid.quantity;
	return bid.face > previousBid.face;
}

export function isLegalBid(bid: Bid, previousBid: Bid | null, diceInPlay: number): boolean {
	return (
		Number.isInteger(bid.quantity) &&
		bid.quantity >= 1 &&
		bid.quantity <= diceInPlay &&
		FACES.includes(bid.face) &&
		isHigherBid(bid, previousBid)
	);
}

export function lowestRaise(previousBid: Bid | null, diceInPlay: number): Bid | null {
	if (!previousBid) return { quantity: 1, face: 2 };

	const { quantity, face } = previousBid;
	const raise: Bid = face < 6 ? { quantity, face: FACES[face] } : { quantity: quantity + 1, face: 1 };
	return isLegalBid(raise, previousBid, diceInPlay) ? raise : null;
}

export function countMatching(allDice: readonly Face[], face: Face): number {
	return allDice.filter((die) => die === face || die === WILD).length;
}

export function resolveChallenge(bid: Bid, allDice: readonly Face[]): ChallengeResult {
	const count = countMatching(allDice, bid.face);
	return { count, loser: count >= bid.quantity ? 'challenger' : 'bidder' };
}
