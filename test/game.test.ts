import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { countDice, play, type Action, type Game } from '../dist/index.js';
import { lowestRaise } from '../dist/index.js';

const allOnes = () => 0;
const names = ['Ann', 'Ben', 'Cat'];

function run(actions: Action[], random = allOnes): Game {
	return actions.reduce<Game>((game, action) => play(game, action, random), { phase: 'setup' });
}

const start: Action = { type: 'start', names };
const look: Action = { type: 'look' };
const challenge: Action = { type: 'challenge' };
const bid = (quantity: number, face: 1 | 2 | 3 | 4 | 5 | 6): Action => ({ type: 'bid', bid: { quantity, face } });

describe('starting', () => {
	it('needs three to six players with different names', () => {
		for (const bad of [['Ann', 'Ben'], ['A', 'B', 'C', 'D', 'E', 'F', 'G'], ['Ann', 'Ben', ' '], ['Ann', 'ann ', 'Cat']]) {
			assert.throws(() => run([{ type: 'start', names: bad }]));
		}
	});

	it('gives everyone five dice', () => {
		const game = run([start]);
		assert.equal(game.phase, 'passing');
		assert.ok(game.phase === 'passing' && countDice(game.players) === 15 && game.turn === 0);
	});
});

describe('taking turns', () => {
	it('passes to the next player after a bid', () => {
		const game = run([start, look, bid(2, 3)]);
		assert.ok(game.phase === 'passing' && game.turn === 1 && game.bid?.player === 0);
	});

	it('rejects moves that break the rules', () => {
		assert.throws(() => run([start, bid(2, 3)]));
		assert.throws(() => run([start, look, challenge]));
		assert.throws(() => run([start, look, bid(16, 3)]));
		assert.throws(() => run([start, look, bid(2, 3), look, bid(2, 3)]));
		assert.throws(() => run([start, look, { type: 'nextRound' }]));
	});

	it('never changes the old game', () => {
		const before = run([start, look, bid(2, 3), look]);
		const copy = structuredClone(before);
		play(before, challenge);
		assert.deepEqual(before, copy);
	});
});

describe('challenging', () => {
	it('costs the challenger a die when the bid was true, and they start the next round', () => {
		const game = run([start, look, bid(15, 3), look, challenge]);
		assert.ok(game.phase === 'reveal');
		assert.equal(game.result.loser, 1);
		assert.deepEqual(game.players.map((player) => player.dice.length), [5, 4, 5]);

		const next = play(game, { type: 'nextRound' });
		assert.ok(next.phase === 'passing' && next.round === 2 && next.turn === 1 && next.bid === null);
		assert.deepEqual(next.players.map((player) => player.dice.length), [5, 4, 5]);
	});

	it('costs the bidder a die when the bid was a lie', () => {
		const game = run([start, look, bid(1, 6), look, challenge], () => 0.2);
		assert.ok(game.phase === 'reveal' && game.result.loser === 0 && game.result.count === 0);
	});
});

describe('a whole game', () => {
	it('always ends with one player holding dice', () => {
		for (let i = 0; i < 200; i++) {
			let game = run([{ type: 'start', names: [...names, 'Dee', 'Eve', 'Fay'].slice(0, 3 + (i % 4)) }], Math.random);
			while (game.phase !== 'finished') {
				if (game.phase === 'passing') {
					assert.ok(game.players[game.turn].dice.length > 0);
					game = play(game, look);
				} else if (game.phase === 'bidding') {
					const raise = lowestRaise(game.bid, countDice(game.players));
					game = play(game, raise && (!game.bid || Math.random() < 0.6) ? { type: 'bid', bid: raise } : challenge);
				} else {
					game = play(game, { type: 'nextRound' });
				}
			}
			assert.equal(game.players.filter((player) => player.dice.length > 0).length, 1);
			assert.ok(game.players[game.turn].dice.length > 0);
		}
	});
});
