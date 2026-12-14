import type { PlacedBid, RoundResult } from './game.js';
import type { Bid, Face } from './rules.js';

export interface TablePlayer {
	name: string;
	dice: (Face | null)[];
}

export interface RoomPlayer extends TablePlayer {
	connected: boolean;
}

interface Room {
	code: string;
	host: string;
	you: number;
	notice: string;
	players: RoomPlayer[];
}

interface RoomTable extends Room {
	round: number;
	turn: number;
	bid: PlacedBid | null;
}

export type RoomView =
	| (Room & { phase: 'setup' })
	| (RoomTable & { phase: 'bidding' })
	| (RoomTable & { phase: 'reveal' | 'finished'; result: RoundResult });

type Empty = Record<string, never>;

export type ClientMessage =
	| { type: 'login'; payload: { name: string } }
	| { type: 'resume'; payload: { token: string } }
	| { type: 'createRoom'; payload: Empty }
	| { type: 'joinRoom'; payload: { code: string } }
	| { type: 'leaveRoom'; payload: Empty }
	| { type: 'start'; payload: Empty }
	| { type: 'bid'; payload: Bid }
	| { type: 'challenge'; payload: Empty }
	| { type: 'nextRound'; payload: Empty }
	| { type: 'newGame'; payload: Empty }
	| { type: 'pong'; payload: Empty };

export type ServerMessage =
	| { type: 'welcome'; payload: { name: string; token: string } }
	| { type: 'room'; payload: { room: RoomView | null } }
	| { type: 'error'; payload: { message: string } }
	| { type: 'ping'; payload: Empty };
