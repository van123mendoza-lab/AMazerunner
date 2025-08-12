import { z } from "zod";

export const playerSchema = z.object({
  id: z.string(),
  name: z.string(),
  color: z.string(),
  x: z.number(),
  y: z.number(),
  isHost: z.boolean().default(false),
  isReady: z.boolean().default(false),
});

export const roomSchema = z.object({
  id: z.string(),
  code: z.string(),
  hostId: z.string(),
  players: z.array(playerSchema),
  gameState: z.enum(['waiting', 'starting', 'playing', 'finished']),
  maze: z.array(z.array(z.number())).optional(),
  startTime: z.number().optional(),
  winner: playerSchema.optional(),
});

export const gameMessageSchema = z.object({
  type: z.enum([
    'join-room',
    'create-room', 
    'start-game',
    'player-move',
    'game-update',
    'player-joined',
    'player-left',
    'game-started',
    'game-countdown',
    'game-go',
    'game-finished',
    'error'
  ]),
  payload: z.any(),
});

export type Player = z.infer<typeof playerSchema>;
export type Room = z.infer<typeof roomSchema>;
export type GameMessage = z.infer<typeof gameMessageSchema>;

export const createRoomSchema = z.object({
  playerName: z.string().min(1).max(20),
});

export const joinRoomSchema = z.object({
  roomCode: z.string().length(6),
  playerName: z.string().min(1).max(20),
});

export const playerMoveSchema = z.object({
  direction: z.enum(['up', 'down', 'left', 'right']),
});

export type CreateRoom = z.infer<typeof createRoomSchema>;
export type JoinRoom = z.infer<typeof joinRoomSchema>;
export type PlayerMove = z.infer<typeof playerMoveSchema>;
