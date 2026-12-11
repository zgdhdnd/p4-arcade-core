import { LIARS_DICE, isLegalBid, resolveChallenge, rollDice, type Bid, type Face } from './rules.js';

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

export type Game =
	| { phase: 'setup' }
	| (Table & { phase: 'passing' })
	| (Table & { phase: 'bidding' })
	| (Table & { phase: 'reveal'; result: RoundResult })
	| (Table & { phase: 'finished'; result: RoundResult });

export type Action =
	| { type: 'start'; names: string[] }
	| { type: 'look' }
	| { type: 'bid'; bid: Bid }
	| { type: 'challenge' }
	| { type: 'nextRound' }
	| { type: 'newGame' };

export function play(game: Game, action: Action, random: () => number = Math.random): Game {
	switch (action.type) {
		case 'start':
			if (game.phase !== 'setup') throw new Error('The game has already started.');
			return start(action.names, random);
		case 'look':
			if (game.phase !== 'passing') throw new Error('Nobody is waiting to look at their dice.');
			return { ...game, phase: 'bidding' };
		case 'bid':
			if (game.phase !== 'bidding') throw new Error("You can't bid right now.");
			return placeBid(game, action.bid);
		case 'challenge':
			if (game.phase !== 'bidding') throw new Error("You can't call liar right now.");
			return challenge(game);
		case 'nextRound':
			if (game.phase !== 'reveal') throw new Error("The round isn't over yet.");
			return nextRound(game, random);
		case 'newGame':
			return { phase: 'setup' };
		default:
			return action satisfies never;
	}
}

export function countDice(players: Player[]): number {
	return players.reduce((total, player) => total + player.dice.length, 0);
}

function start(names: string[], random: () => number): Game {
	const trimmed = names.map((name) => name.trim());
	const different = new Set(trimmed.map((name) => name.toLowerCase()));

	if (trimmed.length < LIARS_DICE.minPlayers) throw new Error(`You need at least ${LIARS_DICE.minPlayers} players.`);
	if (trimmed.length > LIARS_DICE.maxPlayers) throw new Error(`You can have at most ${LIARS_DICE.maxPlayers} players.`);
	if (different.has('')) throw new Error('Every player needs a name.');
	if (different.size < trimmed.length) throw new Error('Every player needs a different name.');

	const players = trimmed.map((name) => ({ name, dice: rollDice(LIARS_DICE.dicePerPlayer, random) }));
	return { phase: 'passing', players, round: 1, turn: Math.floor(random() * players.length), bid: null };
}

function placeBid(table: Table, { quantity, face }: Bid): Game {
	if (!isLegalBid({ quantity, face }, table.bid, countDice(table.players))) {
		throw new Error("A bid must raise the last one, and can't be more than the dice on the table.");
	}
	return {
		...table,
		phase: 'passing',
		bid: { quantity, face, player: table.turn },
		turn: playerAfter(table.players, table.turn)
	};
}

function challenge(table: Table): Game {
	const { bid, turn: challenger } = table;
	if (!bid) throw new Error('There is no bid to challenge yet.');

	const hands = table.players.map((player) => player.dice);
	const { count, loser: side } = resolveChallenge(bid, hands.flat());
	const loser = side === 'challenger' ? challenger : bid.player;

	const players = table.players.map((player, i) => (i === loser ? { ...player, dice: player.dice.slice(1) } : player));
	const stillIn = players.filter((player) => player.dice.length > 0);
	return {
		...table,
		phase: stillIn.length === 1 ? 'finished' : 'reveal',
		players,
		turn: players[loser].dice.length > 0 ? loser : playerAfter(players, loser),
		result: { bid, challenger, loser, count, hands }
	};
}

function nextRound({ players, round, turn }: Table, random: () => number): Game {
	return {
		phase: 'passing',
		players: players.map(({ name, dice }) => ({ name, dice: rollDice(dice.length, random) })),
		round: round + 1,
		turn,
		bid: null
	};
}

function playerAfter(players: Player[], turn: number): number {
	let next = turn;
	do {
		next = (next + 1) % players.length;
	} while (players[next].dice.length === 0);
	return next;
}
