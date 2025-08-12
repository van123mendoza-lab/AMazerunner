# Multiplayer Maze Racing Game

A real-time multiplayer maze racing game where players compete to reach the exit first. Built with Node.js, Express, and WebSockets.

## Features

- Real-time multiplayer gameplay with WebSocket communication
- Room-based game system with 6-digit join codes
- Procedurally generated mazes for each round
- Audio effects and countdown system
- Mobile-friendly touch controls
- Player identification with names and colors
- 5-10 second quick rounds

## Tech Stack

- **Backend**: Node.js, Express, WebSocket (ws library)
- **Frontend**: React, TypeScript, Vite
- **Styling**: Tailwind CSS with custom dark theme
- **Real-time Communication**: WebSockets for multiplayer synchronization

## Quick Start

### Development
```bash
npm install
npm run dev
```

### Production
```bash
npm install
npm run build
npm start
```

## Deployment

This game is ready to deploy on:
- Railway
- Render
- Glitch
- Any Node.js hosting platform

### Environment Variables
No environment variables required - the game works out of the box!

### Port Configuration
The app automatically uses the PORT environment variable provided by hosting platforms, with a fallback to port 5000.

## How to Play

1. **Create a Room**: Enter your name and click "Create Room" to become the host
2. **Join a Room**: Enter a 6-digit room code and your name to join an existing game
3. **Start the Game**: The host can start the game when at least 2 players are in the room
4. **Race Through the Maze**: Use arrow keys or WASD to navigate through the maze
5. **Win**: Be the first player to reach the green exit square!

## Game Controls

- **Desktop**: Arrow keys or WASD
- **Mobile**: Touch controls (tap to move)
- **Audio**: Toggle button to enable/disable sound effects

## Architecture

- **Room Management**: Players create/join rooms with unique codes
- **Game States**: Waiting → Starting → Playing → Finished
- **Maze Generation**: Procedural maze generation using recursive backtracking
- **Real-time Sync**: All player positions and game events synchronized via WebSockets