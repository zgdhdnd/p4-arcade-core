import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
	BOARD_SIZE,
	FLEET,
	canPlaceShip,
	createRandomBoard,
	isGameComplete,
	isSunk,
	isValidFleet,
	isValidShot,
	opponentView,
	seededRng,
	shipCells,
	updateBoard,
	type BattleshipBoard,
	type Ship
} from '../dist/index.js';

// Tests run against the compiled output, the same files npm users get.

/** The fleet stacked in the top-left corner, one ship per row. */
const fleet: Ship[] = FLEET.map(({ name, size }, row) => ({ name, size, x: 0, y: row, horizontal: true }));
const board: BattleshipBoard = { ships: fleet, shots: [] };

describe('createRandomBoard', () => {
	it('places all five ships legally, with no shots', () => {
		for (let seed = 0; seed < 50; seed++) {
			const random = createRandomBoard(seededRng(seed));
			assert.equal(isValidFleet(random.ships), true, `seed ${seed}`);
			assert.deepEqual(random.shots, []);
		}
	});

	it('is repeatable with the same random function', () => {
		assert.deepEqual(createRandomBoard(seededRng(7)), createRandomBoard(seededRng(7)));
		assert.notDeepEqual(createRandomBoard(seededRng(7)), createRandomBoard(seededRng(8)));
	});

	it('gives up instead of looping forever on a broken random function', () => {
		assert.throws(() => createRandomBoard(() => 0), /Could not place/);
	});
});

describe('canPlaceShip and isValidFleet', () => {
	it('rejects ships that leave the board', () => {
		const carrier = { ...fleet[0], x: 6 };
		assert.equal(canPlaceShip(fleet, carrier), false);
		assert.equal(canPlaceShip(fleet, { ...fleet[0], x: 5 }), true);
		assert.equal(canPlaceShip(fleet, { ...fleet[0], y: -1 }), false);
	});

	it('rejects overlaps but lets a ship move over its own old spot', () => {
		assert.equal(canPlaceShip(fleet, { ...fleet[4], y: 0 }), false);
		assert.equal(canPlaceShip(fleet, { ...fleet[4], x: 1 }), true);
	});

	it('accepts exactly the five ships', () => {
		assert.equal(isValidFleet(fleet), true);
		assert.equal(isValidFleet(fleet.slice(1)), false);
		assert.equal(isValidFleet([...fleet.slice(0, 4), { ...fleet[3] }]), false);
		assert.equal(isValidFleet([...fleet.slice(0, 4), { ...fleet[4], size: 3 }]), false);
		assert.equal(isValidFleet([...fleet.slice(0, 4), { ...fleet[4], y: 0 }]), false);
	});
});

describe('shots', () => {
	it('isValidShot is false off the board and for repeats', () => {
		assert.equal(isValidShot(board, 0, 0), true);
		assert.equal(isValidShot(board, BOARD_SIZE, 0), false);
		assert.equal(isValidShot(board, 1.5, 0), false);
		assert.equal(isValidShot(updateBoard(board, 0, 0), 0, 0), false);
	});

	it('updateBoard records hits and misses on a new board', () => {
		const afterHit = updateBoard(board, 0, 0);
		const afterMiss = updateBoard(afterHit, 9, 9);
		assert.deepEqual(afterMiss.shots, [
			{ x: 0, y: 0, hit: true },
			{ x: 9, y: 9, hit: false }
		]);
		assert.deepEqual(board.shots, []);
		assert.notEqual(afterHit.ships[0], board.ships[0]);
	});

	it('updateBoard refuses an invalid shot', () => {
		assert.throws(() => updateBoard(updateBoard(board, 3, 3), 3, 3), RangeError);
	});
});

describe('sinking and winning', () => {
	const sinkAll = (start: BattleshipBoard) =>
		start.ships.flatMap(shipCells).reduce((b, [x, y]) => updateBoard(b, x, y), start);

	it('isSunk once every square of a ship is hit', () => {
		let next = updateBoard(board, 0, 4);
		assert.equal(isSunk(next, fleet[4]), false);
		next = updateBoard(next, 1, 4);
		assert.equal(isSunk(next, fleet[4]), true);
	});

	it('isGameComplete only when every ship is sunk', () => {
		assert.equal(isGameComplete(board), false);
		const done = sinkAll(board);
		assert.equal(isGameComplete(done), true);
		assert.equal(isGameComplete({ ships: [], shots: [] }), false);
	});

	it('opponentView hides ships until they sink', () => {
		const hidden = opponentView(updateBoard(board, 0, 0));
		assert.deepEqual(hidden.ships, []);
		assert.equal(hidden.shots.length, 1);

		const destroyerSunk = opponentView(updateBoard(updateBoard(board, 0, 4), 1, 4));
		assert.deepEqual(
			destroyerSunk.ships.map((ship) => ship.name),
			['destroyer']
		);
	});
});
