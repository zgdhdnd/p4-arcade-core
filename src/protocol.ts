import type { Bid, Face } from './liars-dice.js';

type Empty = Record<string, never>;

export type ClientMessage =
	| { type: 'authenticate'; payload: { ticket: string } }
	| { type: 'join'; payload: { roomId: string } }
	| { type: 'watch'; payload: { roomId: string } }
	| { type: 'start'; payload: Empty }
	| { type: 'bid'; payload: Bid }
	| { type: 'challenge'; payload: Empty }
	| { type: 'leave'; payload: Empty }
	| { type: 'ping'; payload: Empty };

export type ServerMessage =
	| { type: 'authenticated'; payload: { userId: string } }
	| { type: 'state'; payload: RoomState }
	| { type: 'error'; payload: { status: ErrorStatus; message: string } }
	| { type: 'pong'; payload: Empty };

export type ErrorStatus = 400 | 401 | 403 | 404 | 409 | 410 | 500;

export type RoomStatus = 'lobby' | 'bidding' | 'reveal' | 'paused' | 'finished';

export interface RoomState {
	id: string;
	status: RoomStatus;
	players: RoomPlayer[];
	you: { id: string; dice: Face[] } | null;
	round: number;
	turn: string | null;
	bid: PlacedBid | null;
	lastRound: RoundResult | null;
	winner: string | null;
	msLeft: number | null;
}

export interface RoomPlayer {
	id: string;
	username: string;
	connected: boolean;
	diceCount: number;
}

export interface PlacedBid extends Bid {
	playerId: string;
}

export type RoundResult =
	| {
			reason: 'challenge';
			loserId: string;
			challengerId: string;
			bid: PlacedBid;
			count: number;
			hands: { playerId: string; dice: Face[] }[];
	  }
	| { reason: 'timeout'; loserId: string }
	| { reason: 'left'; loserId: string };

export interface FinishedGame {
	id: string;
	players: { id: string; username: string }[];
	rounds: number;
	finishedAt: string;
}

export type RoomLookup = { status: 'active'; id: string; canJoin: boolean } | { status: 'finished'; game: FinishedGame };

export interface RoomSummary {
	id: string;
	status: RoomStatus;
	players: string[];
}

export interface RoomLists {
	mine: RoomSummary[];
	live: RoomSummary[];
	finished: FinishedGame[];
}
