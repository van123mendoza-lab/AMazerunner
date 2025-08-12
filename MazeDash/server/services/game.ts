import { WebSocketServer, WebSocket } from 'ws';
import { Server } from 'http';
import { storage } from '../storage';
import { MazeGenerator } from './maze';
import type { Player, Room, GameMessage } from '@shared/schema';
import { randomUUID } from 'crypto';

interface ClientConnection {
  ws: WebSocket;
  playerId?: string;
  roomId?: string;
}

export class GameServer {
  private wss: WebSocketServer;
  private connections: Map<string, ClientConnection> = new Map();
  private playerColors = ['#3B82F6', '#EF4444', '#8B5CF6', '#F59E0B', '#10B981', '#F97316'];

  constructor(server: Server) {
    this.wss = new WebSocketServer({ server, path: '/ws' });
    this.setupWebSocketServer();
  }

  private setupWebSocketServer(): void {
    this.wss.on('connection', (ws: WebSocket) => {
      const connectionId = randomUUID();
      this.connections.set(connectionId, { ws });

      console.log(`New WebSocket connection: ${connectionId}`);

      ws.on('message', async (data: string) => {
        try {
          const message: GameMessage = JSON.parse(data);
          await this.handleMessage(connectionId, message);
        } catch (error) {
          console.error('Error handling message:', error);
          this.sendError(ws, 'Invalid message format');
        }
      });

      ws.on('close', () => {
        this.handleDisconnection(connectionId);
      });

      ws.on('error', (error) => {
        console.error('WebSocket error:', error);
        this.handleDisconnection(connectionId);
      });
    });
  }

  private async handleMessage(connectionId: string, message: GameMessage): Promise<void> {
    const connection = this.connections.get(connectionId);
    if (!connection) return;

    switch (message.type) {
      case 'create-room':
        await this.handleCreateRoom(connectionId, message.payload);
        break;
      case 'join-room':
        await this.handleJoinRoom(connectionId, message.payload);
        break;
      case 'start-game':
        await this.handleStartGame(connectionId);
        break;
      case 'player-move':
        await this.handlePlayerMove(connectionId, message.payload);
        break;
    }
  }

  private async handleCreateRoom(connectionId: string, payload: { playerName: string }): Promise<void> {
    const connection = this.connections.get(connectionId);
    if (!connection) return;

    // Check if this connection is already in a room
    if (connection.roomId && connection.playerId) {
      this.sendError(connection.ws, 'You are already in a room');
      return;
    }

    try {
      const playerId = randomUUID();
      const player: Player = {
        id: playerId,
        name: payload.playerName,
        color: this.playerColors[0],
        x: 1,
        y: 1,
        isHost: true,
        isReady: true,
      };

      const room = await storage.createRoom(player);
      
      connection.playerId = playerId;
      connection.roomId = room.id;

      this.sendMessage(connection.ws, {
        type: 'game-update',
        payload: { room, playerId }
      });

    } catch (error) {
      console.error('Error creating room:', error);
      this.sendError(connection.ws, 'Failed to create room');
    }
  }

  private async handleJoinRoom(connectionId: string, payload: { roomCode: string, playerName: string }): Promise<void> {
    const connection = this.connections.get(connectionId);
    if (!connection) return;

    // Check if this connection is already in a room
    if (connection.roomId && connection.playerId) {
      this.sendError(connection.ws, 'You are already in a room');
      return;
    }

    try {
      const room = await storage.getRoomByCode(payload.roomCode.toUpperCase());
      if (!room) {
        this.sendError(connection.ws, 'Room not found');
        return;
      }

      if (room.players.length >= 6) {
        this.sendError(connection.ws, 'Room is full');
        return;
      }

      if (room.gameState !== 'waiting') {
        this.sendError(connection.ws, 'Game already in progress');
        return;
      }

      // Check for duplicate player names
      const nameExists = room.players.some(p => p.name.toLowerCase() === payload.playerName.toLowerCase());
      if (nameExists) {
        this.sendError(connection.ws, 'Player name already exists in this room');
        return;
      }

      const playerId = randomUUID();
      const player: Player = {
        id: playerId,
        name: payload.playerName,
        color: this.playerColors[room.players.length % this.playerColors.length],
        x: 1,
        y: 1,
        isHost: false,
        isReady: true,
      };

      const updatedRoom = await storage.addPlayerToRoom(room.id, player);
      if (!updatedRoom) {
        this.sendError(connection.ws, 'Failed to join room');
        return;
      }

      connection.playerId = playerId;
      connection.roomId = room.id;

      // Send room state to the joining player first
      this.sendMessage(connection.ws, {
        type: 'game-update',
        payload: { room: updatedRoom, playerId }
      });

      // Then notify all players in the room about the new player
      this.broadcastToRoom(room.id, {
        type: 'player-joined',
        payload: { room: updatedRoom, newPlayer: player }
      });

    } catch (error) {
      console.error('Error joining room:', error);
      this.sendError(connection.ws, 'Failed to join room');
    }
  }

  private async handleStartGame(connectionId: string): Promise<void> {
    const connection = this.connections.get(connectionId);
    if (!connection || !connection.roomId || !connection.playerId) return;

    try {
      const room = await storage.getRoom(connection.roomId);
      if (!room || room.hostId !== connection.playerId) {
        this.sendError(connection.ws, 'Only the host can start the game');
        return;
      }

      if (room.players.length < 2) {
        this.sendError(connection.ws, 'Need at least 2 players to start');
        return;
      }

      // Generate maze
      const mazeGenerator = new MazeGenerator(15, 15);
      const maze = mazeGenerator.generate();

      // Reset player positions
      room.players.forEach(player => {
        player.x = 1;
        player.y = 1;
      });

      room.gameState = 'starting';
      room.maze = maze;
      room.startTime = Date.now();

      await storage.updateRoom(room);

      this.broadcastToRoom(room.id, {
        type: 'game-started',
        payload: { room }
      });

      // Start countdown sequence
      this.startCountdownSequence(room.id);

    } catch (error) {
      console.error('Error starting game:', error);
      this.sendError(connection.ws, 'Failed to start game');
    }
  }

  private async handlePlayerMove(connectionId: string, payload: { direction: string }): Promise<void> {
    const connection = this.connections.get(connectionId);
    if (!connection || !connection.roomId || !connection.playerId) return;

    try {
      const room = await storage.getRoom(connection.roomId);
      if (!room || room.gameState !== 'playing' || !room.maze) return;

      const player = room.players.find(p => p.id === connection.playerId);
      if (!player) return;

      let newX = player.x;
      let newY = player.y;

      switch (payload.direction) {
        case 'up':
          newY = Math.max(0, player.y - 1);
          break;
        case 'down':
          newY = Math.min(room.maze.length - 1, player.y + 1);
          break;
        case 'left':
          newX = Math.max(0, player.x - 1);
          break;
        case 'right':
          newX = Math.min(room.maze[0].length - 1, player.x + 1);
          break;
      }

      // Check if the move is valid
      if (MazeGenerator.isValidMove(room.maze, newX, newY)) {
        const updatedRoom = await storage.updatePlayerPosition(room.id, player.id, newX, newY);
        if (!updatedRoom) return;

        // Check if player reached the exit
        if (MazeGenerator.isExit(room.maze, newX, newY)) {
          updatedRoom.gameState = 'finished';
          updatedRoom.winner = updatedRoom.players.find(p => p.id === player.id);
          await storage.updateRoom(updatedRoom);

          this.broadcastToRoom(room.id, {
            type: 'game-finished',
            payload: { room: updatedRoom, winner: updatedRoom.winner }
          });

          // Reset game state after 5 seconds
          setTimeout(async () => {
            const currentRoom = await storage.getRoom(room.id);
            if (currentRoom && currentRoom.gameState === 'finished') {
              currentRoom.gameState = 'waiting';
              currentRoom.maze = undefined;
              currentRoom.winner = undefined;
              currentRoom.startTime = undefined;
              
              // Reset all player positions
              currentRoom.players.forEach(p => {
                p.x = 1;
                p.y = 1;
              });
              
              await storage.updateRoom(currentRoom);
              
              this.broadcastToRoom(room.id, {
                type: 'game-update',
                payload: { room: currentRoom }
              });
            }
          }, 5000);
        } else {
          // Broadcast player position update
          this.broadcastToRoom(room.id, {
            type: 'game-update',
            payload: { room: updatedRoom }
          });
        }
      }

    } catch (error) {
      console.error('Error handling player move:', error);
    }
  }

  private handleDisconnection(connectionId: string): void {
    const connection = this.connections.get(connectionId);
    if (connection && connection.roomId && connection.playerId) {
      this.handlePlayerLeave(connection.roomId, connection.playerId);
    }
    this.connections.delete(connectionId);
  }

  private async handlePlayerLeave(roomId: string, playerId: string): Promise<void> {
    try {
      const updatedRoom = await storage.removePlayerFromRoom(roomId, playerId);
      if (updatedRoom) {
        this.broadcastToRoom(roomId, {
          type: 'player-left',
          payload: { room: updatedRoom, leftPlayerId: playerId }
        });
      }
    } catch (error) {
      console.error('Error handling player leave:', error);
    }
  }

  private broadcastToRoom(roomId: string, message: GameMessage): void {
    this.connections.forEach((connection) => {
      if (connection.roomId === roomId && connection.ws.readyState === WebSocket.OPEN) {
        this.sendMessage(connection.ws, message);
      }
    });
  }

  private sendMessage(ws: WebSocket, message: GameMessage): void {
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify(message));
    }
  }

  private async startCountdownSequence(roomId: string): Promise<void> {
    const room = await storage.getRoom(roomId);
    if (!room || room.gameState !== 'starting') return;

    // Send countdown events: 3, 2, 1
    for (let count = 3; count >= 1; count--) {
      setTimeout(() => {
        this.broadcastToRoom(roomId, {
          type: 'game-countdown',
          payload: { count }
        });
      }, (3 - count) * 1000);
    }

    // Send GO event and start the game
    setTimeout(async () => {
      const currentRoom = await storage.getRoom(roomId);
      if (currentRoom && currentRoom.gameState === 'starting') {
        currentRoom.gameState = 'playing';
        await storage.updateRoom(currentRoom);
        
        this.broadcastToRoom(roomId, {
          type: 'game-go',
          payload: { room: currentRoom }
        });
      }
    }, 3000);
  }

  private sendError(ws: WebSocket, message: string): void {
    this.sendMessage(ws, {
      type: 'error',
      payload: { message }
    });
  }
}
