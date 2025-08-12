// server/index.ts
import express2 from "express";

// server/routes.ts
import { createServer } from "http";

// server/services/game.ts
import { WebSocketServer, WebSocket } from "ws";

// server/storage.ts
import { randomUUID } from "crypto";
var MemStorage = class {
  rooms;
  constructor() {
    this.rooms = /* @__PURE__ */ new Map();
  }
  async createRoom(hostPlayer) {
    const roomId = randomUUID();
    const code = this.generateRoomCode();
    const room = {
      id: roomId,
      code,
      hostId: hostPlayer.id,
      players: [{ ...hostPlayer, isHost: true, isReady: true }],
      gameState: "waiting"
    };
    this.rooms.set(roomId, room);
    return room;
  }
  async getRoom(roomId) {
    return this.rooms.get(roomId);
  }
  async getRoomByCode(code) {
    return Array.from(this.rooms.values()).find((room) => room.code === code);
  }
  async updateRoom(room) {
    this.rooms.set(room.id, room);
    return room;
  }
  async deleteRoom(roomId) {
    this.rooms.delete(roomId);
  }
  async addPlayerToRoom(roomId, player) {
    const room = this.rooms.get(roomId);
    if (!room || room.players.length >= 6) {
      return void 0;
    }
    room.players.push({ ...player, isReady: true });
    this.rooms.set(roomId, room);
    return room;
  }
  async removePlayerFromRoom(roomId, playerId) {
    const room = this.rooms.get(roomId);
    if (!room) return void 0;
    room.players = room.players.filter((p) => p.id !== playerId);
    if (room.hostId === playerId) {
      if (room.players.length === 0) {
        this.rooms.delete(roomId);
        return void 0;
      } else {
        room.hostId = room.players[0].id;
        room.players[0].isHost = true;
      }
    }
    this.rooms.set(roomId, room);
    return room;
  }
  async updatePlayerPosition(roomId, playerId, x, y) {
    const room = this.rooms.get(roomId);
    if (!room) return void 0;
    const player = room.players.find((p) => p.id === playerId);
    if (!player) return void 0;
    player.x = x;
    player.y = y;
    this.rooms.set(roomId, room);
    return room;
  }
  generateRoomCode() {
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
    let code = "";
    for (let i = 0; i < 6; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return code;
  }
};
var storage = new MemStorage();

// server/services/maze.ts
var MazeGenerator = class {
  width;
  height;
  maze;
  constructor(width = 15, height = 15) {
    this.width = width;
    this.height = height;
    this.maze = [];
  }
  generate() {
    this.initializeMaze();
    const stack = [];
    const startCell = this.maze[0][0];
    startCell.visited = true;
    stack.push(startCell);
    while (stack.length > 0) {
      const current = stack[stack.length - 1];
      const neighbors = this.getUnvisitedNeighbors(current);
      if (neighbors.length > 0) {
        const next = neighbors[Math.floor(Math.random() * neighbors.length)];
        this.removeWall(current, next);
        next.visited = true;
        stack.push(next);
      } else {
        stack.pop();
      }
    }
    return this.convertToGrid();
  }
  initializeMaze() {
    this.maze = [];
    for (let y = 0; y < this.height; y++) {
      this.maze[y] = [];
      for (let x = 0; x < this.width; x++) {
        this.maze[y][x] = {
          x,
          y,
          walls: { top: true, right: true, bottom: true, left: true },
          visited: false
        };
      }
    }
  }
  getUnvisitedNeighbors(cell) {
    const neighbors = [];
    const { x, y } = cell;
    if (y > 0 && !this.maze[y - 1][x].visited) {
      neighbors.push(this.maze[y - 1][x]);
    }
    if (x < this.width - 1 && !this.maze[y][x + 1].visited) {
      neighbors.push(this.maze[y][x + 1]);
    }
    if (y < this.height - 1 && !this.maze[y + 1][x].visited) {
      neighbors.push(this.maze[y + 1][x]);
    }
    if (x > 0 && !this.maze[y][x - 1].visited) {
      neighbors.push(this.maze[y][x - 1]);
    }
    return neighbors;
  }
  removeWall(current, next) {
    const dx = current.x - next.x;
    const dy = current.y - next.y;
    if (dx === 1) {
      current.walls.left = false;
      next.walls.right = false;
    } else if (dx === -1) {
      current.walls.right = false;
      next.walls.left = false;
    }
    if (dy === 1) {
      current.walls.top = false;
      next.walls.bottom = false;
    } else if (dy === -1) {
      current.walls.bottom = false;
      next.walls.top = false;
    }
  }
  convertToGrid() {
    const gridWidth = this.width * 2 + 1;
    const gridHeight = this.height * 2 + 1;
    const grid = [];
    for (let y = 0; y < gridHeight; y++) {
      grid[y] = [];
      for (let x = 0; x < gridWidth; x++) {
        grid[y][x] = 1;
      }
    }
    for (let y = 0; y < this.height; y++) {
      for (let x = 0; x < this.width; x++) {
        const cell = this.maze[y][x];
        const gridX = x * 2 + 1;
        const gridY = y * 2 + 1;
        grid[gridY][gridX] = 0;
        if (!cell.walls.top && gridY > 0) {
          grid[gridY - 1][gridX] = 0;
        }
        if (!cell.walls.right && gridX < gridWidth - 1) {
          grid[gridY][gridX + 1] = 0;
        }
        if (!cell.walls.bottom && gridY < gridHeight - 1) {
          grid[gridY + 1][gridX] = 0;
        }
        if (!cell.walls.left && gridX > 0) {
          grid[gridY][gridX - 1] = 0;
        }
      }
    }
    grid[1][1] = 0;
    const exitY = gridHeight - 2;
    const exitX = gridWidth - 2;
    grid[exitY][exitX] = 2;
    return grid;
  }
  static isValidMove(maze, x, y) {
    if (y < 0 || y >= maze.length || x < 0 || x >= maze[0].length) {
      return false;
    }
    return maze[y][x] !== 1;
  }
  static isExit(maze, x, y) {
    if (y < 0 || y >= maze.length || x < 0 || x >= maze[0].length) {
      return false;
    }
    return maze[y][x] === 2;
  }
};

// server/services/game.ts
import { randomUUID as randomUUID2 } from "crypto";
var GameServer = class {
  wss;
  connections = /* @__PURE__ */ new Map();
  playerColors = ["#3B82F6", "#EF4444", "#8B5CF6", "#F59E0B", "#10B981", "#F97316"];
  constructor(server) {
    this.wss = new WebSocketServer({ server, path: "/ws" });
    this.setupWebSocketServer();
  }
  setupWebSocketServer() {
    this.wss.on("connection", (ws) => {
      const connectionId = randomUUID2();
      this.connections.set(connectionId, { ws });
      console.log(`New WebSocket connection: ${connectionId}`);
      ws.on("message", async (data) => {
        try {
          const message = JSON.parse(data);
          await this.handleMessage(connectionId, message);
        } catch (error) {
          console.error("Error handling message:", error);
          this.sendError(ws, "Invalid message format");
        }
      });
      ws.on("close", () => {
        this.handleDisconnection(connectionId);
      });
      ws.on("error", (error) => {
        console.error("WebSocket error:", error);
        this.handleDisconnection(connectionId);
      });
    });
  }
  async handleMessage(connectionId, message) {
    const connection = this.connections.get(connectionId);
    if (!connection) return;
    switch (message.type) {
      case "create-room":
        await this.handleCreateRoom(connectionId, message.payload);
        break;
      case "join-room":
        await this.handleJoinRoom(connectionId, message.payload);
        break;
      case "start-game":
        await this.handleStartGame(connectionId);
        break;
      case "player-move":
        await this.handlePlayerMove(connectionId, message.payload);
        break;
    }
  }
  async handleCreateRoom(connectionId, payload) {
    const connection = this.connections.get(connectionId);
    if (!connection) return;
    if (connection.roomId && connection.playerId) {
      this.sendError(connection.ws, "You are already in a room");
      return;
    }
    try {
      const playerId = randomUUID2();
      const player = {
        id: playerId,
        name: payload.playerName,
        color: this.playerColors[0],
        x: 1,
        y: 1,
        isHost: true,
        isReady: true
      };
      const room = await storage.createRoom(player);
      connection.playerId = playerId;
      connection.roomId = room.id;
      this.sendMessage(connection.ws, {
        type: "game-update",
        payload: { room, playerId }
      });
    } catch (error) {
      console.error("Error creating room:", error);
      this.sendError(connection.ws, "Failed to create room");
    }
  }
  async handleJoinRoom(connectionId, payload) {
    const connection = this.connections.get(connectionId);
    if (!connection) return;
    if (connection.roomId && connection.playerId) {
      this.sendError(connection.ws, "You are already in a room");
      return;
    }
    try {
      const room = await storage.getRoomByCode(payload.roomCode.toUpperCase());
      if (!room) {
        this.sendError(connection.ws, "Room not found");
        return;
      }
      if (room.players.length >= 6) {
        this.sendError(connection.ws, "Room is full");
        return;
      }
      if (room.gameState !== "waiting") {
        this.sendError(connection.ws, "Game already in progress");
        return;
      }
      const nameExists = room.players.some((p) => p.name.toLowerCase() === payload.playerName.toLowerCase());
      if (nameExists) {
        this.sendError(connection.ws, "Player name already exists in this room");
        return;
      }
      const playerId = randomUUID2();
      const player = {
        id: playerId,
        name: payload.playerName,
        color: this.playerColors[room.players.length % this.playerColors.length],
        x: 1,
        y: 1,
        isHost: false,
        isReady: true
      };
      const updatedRoom = await storage.addPlayerToRoom(room.id, player);
      if (!updatedRoom) {
        this.sendError(connection.ws, "Failed to join room");
        return;
      }
      connection.playerId = playerId;
      connection.roomId = room.id;
      this.sendMessage(connection.ws, {
        type: "game-update",
        payload: { room: updatedRoom, playerId }
      });
      this.broadcastToRoom(room.id, {
        type: "player-joined",
        payload: { room: updatedRoom, newPlayer: player }
      });
    } catch (error) {
      console.error("Error joining room:", error);
      this.sendError(connection.ws, "Failed to join room");
    }
  }
  async handleStartGame(connectionId) {
    const connection = this.connections.get(connectionId);
    if (!connection || !connection.roomId || !connection.playerId) return;
    try {
      const room = await storage.getRoom(connection.roomId);
      if (!room || room.hostId !== connection.playerId) {
        this.sendError(connection.ws, "Only the host can start the game");
        return;
      }
      if (room.players.length < 2) {
        this.sendError(connection.ws, "Need at least 2 players to start");
        return;
      }
      const mazeGenerator = new MazeGenerator(15, 15);
      const maze = mazeGenerator.generate();
      room.players.forEach((player) => {
        player.x = 1;
        player.y = 1;
      });
      room.gameState = "starting";
      room.maze = maze;
      room.startTime = Date.now();
      await storage.updateRoom(room);
      this.broadcastToRoom(room.id, {
        type: "game-started",
        payload: { room }
      });
      this.startCountdownSequence(room.id);
    } catch (error) {
      console.error("Error starting game:", error);
      this.sendError(connection.ws, "Failed to start game");
    }
  }
  async handlePlayerMove(connectionId, payload) {
    const connection = this.connections.get(connectionId);
    if (!connection || !connection.roomId || !connection.playerId) return;
    try {
      const room = await storage.getRoom(connection.roomId);
      if (!room || room.gameState !== "playing" || !room.maze) return;
      const player = room.players.find((p) => p.id === connection.playerId);
      if (!player) return;
      let newX = player.x;
      let newY = player.y;
      switch (payload.direction) {
        case "up":
          newY = Math.max(0, player.y - 1);
          break;
        case "down":
          newY = Math.min(room.maze.length - 1, player.y + 1);
          break;
        case "left":
          newX = Math.max(0, player.x - 1);
          break;
        case "right":
          newX = Math.min(room.maze[0].length - 1, player.x + 1);
          break;
      }
      if (MazeGenerator.isValidMove(room.maze, newX, newY)) {
        const updatedRoom = await storage.updatePlayerPosition(room.id, player.id, newX, newY);
        if (!updatedRoom) return;
        if (MazeGenerator.isExit(room.maze, newX, newY)) {
          updatedRoom.gameState = "finished";
          updatedRoom.winner = updatedRoom.players.find((p) => p.id === player.id);
          await storage.updateRoom(updatedRoom);
          this.broadcastToRoom(room.id, {
            type: "game-finished",
            payload: { room: updatedRoom, winner: updatedRoom.winner }
          });
          setTimeout(async () => {
            const currentRoom = await storage.getRoom(room.id);
            if (currentRoom && currentRoom.gameState === "finished") {
              currentRoom.gameState = "waiting";
              currentRoom.maze = void 0;
              currentRoom.winner = void 0;
              currentRoom.startTime = void 0;
              currentRoom.players.forEach((p) => {
                p.x = 1;
                p.y = 1;
              });
              await storage.updateRoom(currentRoom);
              this.broadcastToRoom(room.id, {
                type: "game-update",
                payload: { room: currentRoom }
              });
            }
          }, 5e3);
        } else {
          this.broadcastToRoom(room.id, {
            type: "game-update",
            payload: { room: updatedRoom }
          });
        }
      }
    } catch (error) {
      console.error("Error handling player move:", error);
    }
  }
  handleDisconnection(connectionId) {
    const connection = this.connections.get(connectionId);
    if (connection && connection.roomId && connection.playerId) {
      this.handlePlayerLeave(connection.roomId, connection.playerId);
    }
    this.connections.delete(connectionId);
  }
  async handlePlayerLeave(roomId, playerId) {
    try {
      const updatedRoom = await storage.removePlayerFromRoom(roomId, playerId);
      if (updatedRoom) {
        this.broadcastToRoom(roomId, {
          type: "player-left",
          payload: { room: updatedRoom, leftPlayerId: playerId }
        });
      }
    } catch (error) {
      console.error("Error handling player leave:", error);
    }
  }
  broadcastToRoom(roomId, message) {
    this.connections.forEach((connection) => {
      if (connection.roomId === roomId && connection.ws.readyState === WebSocket.OPEN) {
        this.sendMessage(connection.ws, message);
      }
    });
  }
  sendMessage(ws, message) {
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify(message));
    }
  }
  async startCountdownSequence(roomId) {
    const room = await storage.getRoom(roomId);
    if (!room || room.gameState !== "starting") return;
    for (let count = 3; count >= 1; count--) {
      setTimeout(() => {
        this.broadcastToRoom(roomId, {
          type: "game-countdown",
          payload: { count }
        });
      }, (3 - count) * 1e3);
    }
    setTimeout(async () => {
      const currentRoom = await storage.getRoom(roomId);
      if (currentRoom && currentRoom.gameState === "starting") {
        currentRoom.gameState = "playing";
        await storage.updateRoom(currentRoom);
        this.broadcastToRoom(roomId, {
          type: "game-go",
          payload: { room: currentRoom }
        });
      }
    }, 3e3);
  }
  sendError(ws, message) {
    this.sendMessage(ws, {
      type: "error",
      payload: { message }
    });
  }
};

// server/routes.ts
async function registerRoutes(app2) {
  const httpServer = createServer(app2);
  new GameServer(httpServer);
  return httpServer;
}

// server/vite.ts
import express from "express";
import fs from "fs";
import path2 from "path";
import { createServer as createViteServer, createLogger } from "vite";

// vite.config.ts
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";
import runtimeErrorOverlay from "@replit/vite-plugin-runtime-error-modal";
var vite_config_default = defineConfig({
  plugins: [
    react(),
    runtimeErrorOverlay(),
    ...process.env.NODE_ENV !== "production" && process.env.REPL_ID !== void 0 ? [
      await import("@replit/vite-plugin-cartographer").then(
        (m) => m.cartographer()
      )
    ] : []
  ],
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "client", "src"),
      "@shared": path.resolve(import.meta.dirname, "shared"),
      "@assets": path.resolve(import.meta.dirname, "attached_assets")
    }
  },
  root: path.resolve(import.meta.dirname, "client"),
  build: {
    outDir: path.resolve(import.meta.dirname, "dist/public"),
    emptyOutDir: true
  },
  server: {
    fs: {
      strict: true,
      deny: ["**/.*"]
    }
  }
});

// server/vite.ts
import { nanoid } from "nanoid";
var viteLogger = createLogger();
function log(message, source = "express") {
  const formattedTime = (/* @__PURE__ */ new Date()).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit",
    hour12: true
  });
  console.log(`${formattedTime} [${source}] ${message}`);
}
async function setupVite(app2, server) {
  const serverOptions = {
    middlewareMode: true,
    hmr: { server },
    allowedHosts: true
  };
  const vite = await createViteServer({
    ...vite_config_default,
    configFile: false,
    customLogger: {
      ...viteLogger,
      error: (msg, options) => {
        viteLogger.error(msg, options);
        process.exit(1);
      }
    },
    server: serverOptions,
    appType: "custom"
  });
  app2.use(vite.middlewares);
  app2.use("*", async (req, res, next) => {
    const url = req.originalUrl;
    try {
      const clientTemplate = path2.resolve(
        import.meta.dirname,
        "..",
        "client",
        "index.html"
      );
      let template = await fs.promises.readFile(clientTemplate, "utf-8");
      template = template.replace(
        `src="/src/main.tsx"`,
        `src="/src/main.tsx?v=${nanoid()}"`
      );
      const page = await vite.transformIndexHtml(url, template);
      res.status(200).set({ "Content-Type": "text/html" }).end(page);
    } catch (e) {
      vite.ssrFixStacktrace(e);
      next(e);
    }
  });
}
function serveStatic(app2) {
  const distPath = path2.resolve(import.meta.dirname, "public");
  if (!fs.existsSync(distPath)) {
    throw new Error(
      `Could not find the build directory: ${distPath}, make sure to build the client first`
    );
  }
  app2.use(express.static(distPath));
  app2.use("*", (_req, res) => {
    res.sendFile(path2.resolve(distPath, "index.html"));
  });
}

// server/index.ts
var app = express2();
app.use(express2.json());
app.use(express2.urlencoded({ extended: false }));
app.use((req, res, next) => {
  const start = Date.now();
  const path3 = req.path;
  let capturedJsonResponse = void 0;
  const originalResJson = res.json;
  res.json = function(bodyJson, ...args) {
    capturedJsonResponse = bodyJson;
    return originalResJson.apply(res, [bodyJson, ...args]);
  };
  res.on("finish", () => {
    const duration = Date.now() - start;
    if (path3.startsWith("/api")) {
      let logLine = `${req.method} ${path3} ${res.statusCode} in ${duration}ms`;
      if (capturedJsonResponse) {
        logLine += ` :: ${JSON.stringify(capturedJsonResponse)}`;
      }
      if (logLine.length > 80) {
        logLine = logLine.slice(0, 79) + "\u2026";
      }
      log(logLine);
    }
  });
  next();
});
(async () => {
  const server = await registerRoutes(app);
  app.use((err, _req, res, _next) => {
    const status = err.status || err.statusCode || 500;
    const message = err.message || "Internal Server Error";
    res.status(status).json({ message });
    throw err;
  });
  if (app.get("env") === "development") {
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }
  const port = parseInt(process.env.PORT || "5000", 10);
  server.listen({
    port,
    host: "0.0.0.0",
    reusePort: true
  }, () => {
    log(`serving on port ${port}`);
  });
})();
