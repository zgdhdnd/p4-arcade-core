import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
	countMatching,
	isHigherBid,
	isLegalBid,
	lowestRaise,
	resolveChallenge,
	rollDice,
	seededRng,
	type Bid,
	type Face
} from '../dist/index.js';

const table: Face[] = [1, 1, 2, 3, 3, 3, 4, 5, 6, 6];

describe('rollDice', () => {
	it('rolls the right number of faces from 1 to 6', () => {
		const dice = rollDice(1000, seededRng(1));
		assert.equal(dice.length, 1000);
		assert.deepEqual([...new Set(dice)].sort(), [1, 2, 3, 4, 5, 6]);
		assert.deepEqual(rollDice(0), []);
	});

	it('uses the whole range of the random function', () => {
		assert.deepEqual(rollDice(1, () => 0), [1]);
		assert.deepEqual(rollDice(1, () => 0.999999), [6]);
	});

	it('is repeatable with the same random function', () => {
		assert.deepEqual(rollDice(5, seededRng(7)), rollDice(5, seededRng(7)));
	});
});

describe('isHigherBid', () => {
	const previous: Bid = { quantity: 3, face: 4 };

	it('accepts any first bid', () => {
		assert.equal(isHigherBid({ quantity: 1, face: 1 }, null), true);
	});

	it('accepts more dice of any face, or the same number of a higher face', () => {
		assert.equal(isHigherBid({ quantity: 4, face: 1 }, previous), true);
		assert.equal(isHigherBid({ quantity: 3, face: 5 }, previous), true);
	});

	it('rejects repeats and lower bids', () => {
		assert.equal(isHigherBid(previous, previous), false);
		assert.equal(isHigherBid({ quantity: 3, face: 3 }, previous), false);
		assert.equal(isHigherBid({ quantity: 2, face: 6 }, previous), false);
	});
});

describe('isLegalBid and lowestRaise', () => {
	it('keeps the quantity between 1 and the dice on the table', () => {
		assert.equal(isLegalBid({ quantity: 0, face: 2 }, null, 15), false);
		assert.equal(isLegalBid({ quantity: 1.5, face: 2 }, null, 15), false);
		assert.equal(isLegalBid({ quantity: 16, face: 2 }, null, 15), false);
		assert.equal(isLegalBid({ quantity: 15, face: 2 }, null, 15), true);
		assert.equal(isLegalBid({ quantity: 1, face: 7 as Face }, null, 15), false);
	});

	it('suggests the smallest raise, or null when only a challenge is left', () => {
		assert.deepEqual(lowestRaise(null, 15), { quantity: 1, face: 2 });
		assert.deepEqual(lowestRaise({ quantity: 3, face: 4 }, 15), { quantity: 3, face: 5 });
		assert.deepEqual(lowestRaise({ quantity: 3, face: 6 }, 15), { quantity: 4, face: 1 });
		assert.equal(lowestRaise({ quantity: 15, face: 6 }, 15), null);
	});
});

describe('countMatching', () => {
	it('counts ones as wild', () => {
		assert.equal(countMatching(table, 3), 5);
		assert.equal(countMatching(table, 2), 3);
	});

	it('counts only ones when the bid is on ones', () => {
		assert.equal(countMatching(table, 1), 2);
	});
});

describe('resolveChallenge', () => {
	it('makes the challenger lose when the bid is met exactly or beaten', () => {
		assert.deepEqual(resolveChallenge({ quantity: 5, face: 3 }, table), { count: 5, loser: 'challenger' });
		assert.deepEqual(resolveChallenge({ quantity: 4, face: 3 }, table), { count: 5, loser: 'challenger' });
	});

	it('makes the bidder lose when there are too few', () => {
		assert.deepEqual(resolveChallenge({ quantity: 6, face: 3 }, table), { count: 5, loser: 'bidder' });
	});
});
