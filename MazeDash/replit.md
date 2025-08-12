# Overview

This is a multiplayer maze racing game built as a full-stack web application. Players can create or join game rooms using 6-digit room codes, compete in real-time maze races, and see live updates of all player positions. The game features procedurally generated mazes, WebSocket-based real-time communication, and a modern React frontend with a dark theme.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React with TypeScript using Vite as the build tool
- **UI Components**: Shadcn/ui component library with Radix UI primitives for accessible components
- **Styling**: Tailwind CSS with a custom dark theme and CSS variables for theming
- **State Management**: React hooks for local state, TanStack Query for server state management
- **Routing**: Wouter for lightweight client-side routing
- **Real-time Communication**: Custom WebSocket client for game events and player synchronization

## Backend Architecture
- **Runtime**: Node.js with Express.js server
- **Real-time Communication**: WebSocket server using the 'ws' library for multiplayer game state synchronization
- **Game Logic**: Custom game server handling room management, player connections, and maze generation
- **Data Storage**: In-memory storage implementation with interface for potential database integration
- **Maze Generation**: Custom maze generation algorithm using recursive backtracking

## Data Storage Solutions
- **Current Implementation**: In-memory storage using Map data structures for rooms and players
- **Database Ready**: Drizzle ORM configured with PostgreSQL dialect for future database integration
- **Session Management**: Express session handling with connect-pg-simple for PostgreSQL sessions

## Authentication and Authorization
- **Current State**: No authentication system implemented - players identified by session/connection
- **Game Authorization**: Room-based access control using 6-digit room codes
- **Host Privileges**: Room creators have special privileges for starting games

## Game Architecture
- **Room Management**: Players create/join rooms with unique codes, hosts can start games
- **Game States**: Waiting → Starting → Playing → Finished state machine
- **Maze Rendering**: HTML5 Canvas-based maze rendering with real-time player position updates
- **Player Movement**: Keyboard-based movement with collision detection
- **Win Conditions**: First player to reach the maze exit wins

# External Dependencies

## Core Framework Dependencies
- **React & Vite**: Frontend framework and build tool
- **Express.js**: Backend web server framework
- **TypeScript**: Type safety across the entire application

## UI and Styling
- **Shadcn/ui & Radix UI**: Comprehensive component library with accessibility features
- **Tailwind CSS**: Utility-first CSS framework with custom theming
- **Lucide React**: Icon library for UI elements

## Real-time Communication
- **ws**: WebSocket library for real-time multiplayer communication
- **Custom WebSocket Client**: Browser-based WebSocket wrapper with reconnection logic

## Database and Data Management
- **Drizzle ORM**: Type-safe ORM configured for PostgreSQL
- **@neondatabase/serverless**: Serverless PostgreSQL driver for Neon database
- **Zod**: Schema validation for type-safe data handling

## Development and Build Tools
- **tsx**: TypeScript execution for development
- **esbuild**: Fast bundling for production server code
- **PostCSS & Autoprefixer**: CSS processing pipeline

## Form and State Management
- **React Hook Form**: Form handling with validation
- **TanStack Query**: Server state management and caching
- **@hookform/resolvers**: Form validation resolvers

## Session and Authentication Ready
- **connect-pg-simple**: PostgreSQL session store for Express sessions
- **express-session**: Session middleware (configured but not actively used)