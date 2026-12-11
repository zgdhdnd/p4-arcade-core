export const LIARS_DICE = { minPlayers: 3, maxPlayers: 6, dicePerPlayer: 5 };
export const FACES = [1, 2, 3, 4, 5, 6];
export const WILD = 1;
export function rollDice(count, random = Math.random) {
    return Array.from({ length: count }, () => FACES[Math.floor(random() * FACES.length)]);
}
export function isHigherBid(bid, previousBid) {
    if (!previousBid)
        return true;
    if (bid.quantity !== previousBid.quantity)
        return bid.quantity > previousBid.quantity;
    return bid.face > previousBid.face;
}
export function isLegalBid(bid, previousBid, diceInPlay) {
    return (Number.isInteger(bid.quantity) &&
        bid.quantity >= 1 &&
        bid.quantity <= diceInPlay &&
        FACES.includes(bid.face) &&
        isHigherBid(bid, previousBid));
}
export function lowestRaise(previousBid, diceInPlay) {
    if (!previousBid)
        return { quantity: 1, face: 2 };
    const { quantity, face } = previousBid;
    const raise = face < 6 ? { quantity, face: FACES[face] } : { quantity: quantity + 1, face: 1 };
    return isLegalBid(raise, previousBid, diceInPlay) ? raise : null;
}
export function countMatching(allDice, face) {
    return allDice.filter((die) => die === face || die === WILD).length;
}
export function resolveChallenge(bid, allDice) {
    const count = countMatching(allDice, bid.face);
    return { count, loser: count >= bid.quantity ? 'challenger' : 'bidder' };
}
