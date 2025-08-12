import type { Express } from "express";
import { createServer, type Server } from "http";
import { GameServer } from "./services/game";

export async function registerRoutes(app: Express): Promise<Server> {
  const httpServer = createServer(app);
  
  // Initialize WebSocket game server
  new GameServer(httpServer);

  return httpServer;
}
