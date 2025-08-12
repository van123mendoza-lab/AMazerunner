import { type Player, type Room } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  createRoom(hostPlayer: Player): Promise<Room>;
  getRoom(roomId: string): Promise<Room | undefined>;
  getRoomByCode(code: string): Promise<Room | undefined>;
  updateRoom(room: Room): Promise<Room>;
  deleteRoom(roomId: string): Promise<void>;
  addPlayerToRoom(roomId: string, player: Player): Promise<Room | undefined>;
  removePlayerFromRoom(roomId: string, playerId: string): Promise<Room | undefined>;
  updatePlayerPosition(roomId: string, playerId: string, x: number, y: number): Promise<Room | undefined>;
}

export class MemStorage implements IStorage {
  private rooms: Map<string, Room>;

  constructor() {
    this.rooms = new Map();
  }

  async createRoom(hostPlayer: Player): Promise<Room> {
    const roomId = randomUUID();
    const code = this.generateRoomCode();
    
    const room: Room = {
      id: roomId,
      code,
      hostId: hostPlayer.id,
      players: [{ ...hostPlayer, isHost: true, isReady: true }],
      gameState: 'waiting',
    };

    this.rooms.set(roomId, room);
    return room;
  }

  async getRoom(roomId: string): Promise<Room | undefined> {
    return this.rooms.get(roomId);
  }

  async getRoomByCode(code: string): Promise<Room | undefined> {
    return Array.from(this.rooms.values()).find(room => room.code === code);
  }

  async updateRoom(room: Room): Promise<Room> {
    this.rooms.set(room.id, room);
    return room;
  }

  async deleteRoom(roomId: string): Promise<void> {
    this.rooms.delete(roomId);
  }

  async addPlayerToRoom(roomId: string, player: Player): Promise<Room | undefined> {
    const room = this.rooms.get(roomId);
    if (!room || room.players.length >= 6) { // Max 6 players
      return undefined;
    }

    room.players.push({ ...player, isReady: true });
    this.rooms.set(roomId, room);
    return room;
  }

  async removePlayerFromRoom(roomId: string, playerId: string): Promise<Room | undefined> {
    const room = this.rooms.get(roomId);
    if (!room) return undefined;

    room.players = room.players.filter(p => p.id !== playerId);
    
    // If host leaves, delete room or assign new host
    if (room.hostId === playerId) {
      if (room.players.length === 0) {
        this.rooms.delete(roomId);
        return undefined;
      } else {
        // Make first remaining player the host
        room.hostId = room.players[0].id;
        room.players[0].isHost = true;
      }
    }

    this.rooms.set(roomId, room);
    return room;
  }

  async updatePlayerPosition(roomId: string, playerId: string, x: number, y: number): Promise<Room | undefined> {
    const room = this.rooms.get(roomId);
    if (!room) return undefined;

    const player = room.players.find(p => p.id === playerId);
    if (!player) return undefined;

    player.x = x;
    player.y = y;
    
    this.rooms.set(roomId, room);
    return room;
  }

  private generateRoomCode(): string {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let code = '';
    for (let i = 0; i < 6; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return code;
  }
}

export const storage = new MemStorage();
