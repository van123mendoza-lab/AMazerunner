import { useState, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import WelcomeScreen from '@/components/WelcomeScreen';
import GameLobby from '@/components/GameLobby';
import MazeCanvas from '@/components/MazeCanvas';
import WinnerModal from '@/components/WinnerModal';
import MobileControls from '@/components/MobileControls';
import { WebSocketClient } from '@/lib/websocket';
import { audioManager } from '@/lib/audio';
import { useToast } from '@/hooks/use-toast';
import type { Room, Player } from '@shared/schema';

type GameState = 'welcome' | 'lobby' | 'starting' | 'countdown' | 'playing' | 'finished';

export default function Game() {
  const [gameState, setGameState] = useState<GameState>('welcome');
  const [room, setRoom] = useState<Room | null>(null);
  const [currentPlayerId, setCurrentPlayerId] = useState<string>('');
  const [wsClient, setWsClient] = useState<WebSocketClient | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [gameStartTime, setGameStartTime] = useState<number>(0);
  const [countdownNumber, setCountdownNumber] = useState<number>(3);
  const [audioEnabled, setAudioEnabled] = useState(true);
  const [isJoining, setIsJoining] = useState(false);
  const { toast } = useToast();

  const currentPlayer = room?.players.find(p => p.id === currentPlayerId);

  useEffect(() => {
    const client = new WebSocketClient();
    setWsClient(client);

    // Set up event handlers
    client.on('game-update', (payload: { room: Room; playerId?: string }) => {
      setRoom(payload.room);
      if (payload.playerId) {
        setCurrentPlayerId(payload.playerId);
      }
      
      // Handle different game states
      if (payload.room.gameState === 'waiting') {
        setGameState('lobby');
        setIsJoining(false); // Reset joining state when successfully joined
      }
    });

    client.on('player-joined', (payload: { room: Room; newPlayer: Player }) => {
      setRoom(payload.room);
      toast({
        title: "Player joined",
        description: `${payload.newPlayer.name} joined the game`,
      });
    });

    client.on('player-left', (payload: { room: Room; leftPlayerId: string }) => {
      setRoom(payload.room);
      toast({
        title: "Player left",
        description: "A player left the game",
      });
    });

    client.on('game-started', (payload: { room: Room }) => {
      setRoom(payload.room);
      setGameState('starting');
      setGameStartTime(Date.now());
      
      toast({
        title: "Game starting!",
        description: "Get ready to race!",
      });
    });

    client.on('game-countdown', (payload: { count: number }) => {
      setCountdownNumber(payload.count);
      setGameState('countdown');
      audioManager.playCountdownBeep();
      
      toast({
        title: `${payload.count}`,
        description: "Get ready...",
      });
    });

    client.on('game-go', (payload: { room: Room }) => {
      setRoom(payload.room);
      setGameState('playing');
      audioManager.playGoSound();
      
      toast({
        title: "GO!",
        description: "Race started!",
      });
    });

    client.on('game-finished', (payload: { room: Room; winner: Player }) => {
      setRoom(payload.room);
      setGameState('finished');
      audioManager.playWinSound();
      
      const winTime = (Date.now() - gameStartTime) / 1000;
      toast({
        title: "Game finished!",
        description: `${payload.winner.name} won in ${winTime.toFixed(1)} seconds!`,
      });

      // Server will automatically reset the room after 5 seconds
      // We'll receive a 'game-update' message to return to lobby
    });

    client.on('error', (payload: { message: string }) => {
      setIsJoining(false); // Reset joining state on error
      toast({
        title: "Error",
        description: payload.message,
        variant: "destructive",
      });
    });

    // Check connection status
    const checkConnection = () => {
      setIsConnected(client.isConnected());
    };
    
    const intervalId = setInterval(checkConnection, 1000);
    checkConnection();

    return () => {
      clearInterval(intervalId);
      client.disconnect();
    };
  }, [toast]);

  // Keyboard controls
  useEffect(() => {
    if (gameState !== 'playing' || !wsClient) return;

    const handleKeyPress = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      let direction: string | null = null;

      switch (key) {
        case 'arrowup':
        case 'w':
          direction = 'up';
          break;
        case 'arrowdown':
        case 's':
          direction = 'down';
          break;
        case 'arrowleft':
        case 'a':
          direction = 'left';
          break;
        case 'arrowright':
        case 'd':
          direction = 'right';
          break;
      }

      if (direction) {
        wsClient.send({
          type: 'player-move',
          payload: { direction }
        });
        e.preventDefault();
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [gameState, wsClient]);

  const handleCreateRoom = useCallback((playerName: string) => {
    if (wsClient) {
      wsClient.send({
        type: 'create-room',
        payload: { playerName }
      });
    }
  }, [wsClient]);

  const handleJoinRoom = useCallback((roomCode: string, playerName: string) => {
    if (wsClient && !isJoining) {
      setIsJoining(true);
      wsClient.send({
        type: 'join-room',
        payload: { roomCode, playerName }
      });
    }
  }, [wsClient, isJoining]);

  const handleStartGame = useCallback(() => {
    if (wsClient) {
      wsClient.send({
        type: 'start-game',
        payload: {}
      });
    }
  }, [wsClient]);

  const handleLeaveRoom = useCallback(() => {
    setRoom(null);
    setCurrentPlayerId('');
    setGameState('welcome');
  }, []);

  const handleCopyRoomCode = useCallback(() => {
    if (room) {
      navigator.clipboard.writeText(room.code);
      toast({
        title: "Copied!",
        description: "Room code copied to clipboard",
      });
    }
  }, [room, toast]);

  const handlePlayAgain = useCallback(() => {
    if (currentPlayer?.isHost) {
      handleStartGame();
    }
  }, [currentPlayer?.isHost, handleStartGame]);

  const handleBackToLobby = useCallback(() => {
    setGameState('lobby');
  }, []);

  const toggleAudio = useCallback(() => {
    const newState = !audioEnabled;
    setAudioEnabled(newState);
    audioManager.setEnabled(newState);
  }, [audioEnabled]);

  const handleMobileMove = useCallback((direction: string) => {
    if (gameState === 'playing' && wsClient) {
      wsClient.send({
        type: 'player-move',
        payload: { direction }
      });
    }
  }, [gameState, wsClient]);

  const renderGameTimer = () => {
    if (!room?.startTime) return null;
    
    const elapsed = Math.max(0, (Date.now() - room.startTime) / 1000);
    return `${Math.floor(elapsed / 60)}:${Math.floor(elapsed % 60).toString().padStart(2, '0')}`;
  };

  return (
    <div className="min-h-screen bg-gray-900 text-text-primary font-inter">
      {/* Header */}
      <header className="bg-surface border-b border-gray-700 px-4 py-3">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">M</span>
            </div>
            <h1 className="text-xl font-bold text-text-primary">Maze Race</h1>
          </div>
          <div className="flex items-center space-x-4 text-sm">
            <Button
              onClick={toggleAudio}
              variant="ghost"
              size="sm"
              className="text-text-secondary hover:text-text-primary"
              data-testid="button-toggle-audio"
            >
              {audioEnabled ? "🔊" : "🔇"} Audio
            </Button>
            <span className={isConnected ? "text-secondary" : "text-red-500"} data-testid="connection-status">
              {isConnected ? "Connected" : "Disconnected"}
            </span>
          </div>
        </div>
      </header>

      <main className="flex-1 p-4">
        <div className="max-w-6xl mx-auto">
          {/* Welcome Screen */}
          {gameState === 'welcome' && (
            <WelcomeScreen
              onCreateRoom={handleCreateRoom}
              onJoinRoom={handleJoinRoom}
              isConnected={isConnected}
            />
          )}

          {/* Game Lobby */}
          {gameState === 'lobby' && room && currentPlayer && (
            <GameLobby
              room={room}
              currentPlayer={currentPlayer}
              onStartGame={handleStartGame}
              onLeaveRoom={handleLeaveRoom}
              onCopyRoomCode={handleCopyRoomCode}
            />
          )}

          {/* Game Starting */}
          {gameState === 'starting' && (
            <div className="flex items-center justify-center min-h-[50vh]">
              <Card className="bg-surface border-gray-700">
                <CardContent className="p-8 text-center">
                  <div className="space-y-4">
                    <div className="animate-spin w-12 h-12 border-4 border-gray-600 border-t-primary rounded-full mx-auto"></div>
                    <h3 className="text-2xl font-semibold">Get Ready!</h3>
                    <p className="text-text-secondary">Game starting soon...</p>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Countdown */}
          {gameState === 'countdown' && (
            <div className="flex items-center justify-center min-h-[50vh]">
              <Card className="bg-surface border-gray-700">
                <CardContent className="p-8 text-center">
                  <div className="space-y-4">
                    <div className="text-8xl font-bold text-accent animate-pulse" data-testid="countdown-number">
                      {countdownNumber}
                    </div>
                    <h3 className="text-2xl font-semibold">Get Ready!</h3>
                    <p className="text-text-secondary">Race starts in {countdownNumber} second{countdownNumber !== 1 ? 's' : ''}...</p>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Active Game */}
          {gameState === 'playing' && room && currentPlayer && (
            <div className="space-y-6">
              {/* Game Header */}
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-4 sm:space-y-0">
                <div className="flex items-center space-x-4">
                  <h2 className="text-2xl font-bold">Race in Progress</h2>
                  <span className="bg-red-600 text-white px-3 py-1 rounded-full text-sm font-medium animate-pulse">LIVE</span>
                </div>
                <div className="flex items-center space-x-6">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-accent" data-testid="game-timer">
                      {renderGameTimer()}
                    </div>
                    <div className="text-xs text-text-secondary">Time</div>
                  </div>
                  <Button 
                    onClick={handleLeaveRoom}
                    variant="secondary"
                    className="bg-gray-700 hover:bg-gray-600 text-sm"
                    data-testid="button-leave-game"
                  >
                    Leave Game
                  </Button>
                </div>
              </div>

              <div className="grid lg:grid-cols-4 gap-6">
                {/* Game Canvas */}
                <div className="lg:col-span-3 order-2 lg:order-1">
                  <MazeCanvas room={room} currentPlayer={currentPlayer} />
                </div>

                {/* Player Status Panel */}
                <div className="space-y-4 order-1 lg:order-2">
                  <Card className="bg-surface border-gray-700">
                    <CardContent className="p-4">
                      <h3 className="text-lg font-semibold mb-3">Live Standings</h3>
                      <div className="space-y-3">
                        {room.players
                          .sort((a, b) => {
                            // Sort by progress (distance to exit - simplified)
                            const aProgress = Math.abs(a.x - (room.maze?.[0].length || 0)) + Math.abs(a.y - (room.maze?.length || 0));
                            const bProgress = Math.abs(b.x - (room.maze?.[0].length || 0)) + Math.abs(b.y - (room.maze?.length || 0));
                            return aProgress - bProgress;
                          })
                          .map((player, index) => (
                            <div key={player.id} className="flex items-center justify-between" data-testid={`standing-${player.id}`}>
                              <div className="flex items-center space-x-3">
                                <span className="text-text-secondary text-sm w-4">{index + 1}</span>
                                <div 
                                  className="w-4 h-4 rounded border border-white"
                                  style={{ backgroundColor: player.color }}
                                />
                                <span className="text-sm">{player.name}</span>
                              </div>
                              <span className="text-xs text-secondary">
                                {player.id === currentPlayer.id ? 'You' : 'Racing'}
                              </span>
                            </div>
                          ))}
                      </div>
                    </CardContent>
                  </Card>

                  {/* Controls Guide */}
                  <Card className="bg-surface border-gray-700">
                    <CardContent className="p-4">
                      <h3 className="text-lg font-semibold mb-3">Controls</h3>
                      <div className="space-y-2 text-sm text-text-secondary">
                        <div className="grid grid-cols-3 gap-1 max-w-24 mx-auto mb-3">
                          <div></div>
                          <kbd className="bg-gray-700 p-1 rounded text-center text-xs">↑</kbd>
                          <div></div>
                          <kbd className="bg-gray-700 p-1 rounded text-center text-xs">←</kbd>
                          <kbd className="bg-gray-700 p-1 rounded text-center text-xs">↓</kbd>
                          <kbd className="bg-gray-700 p-1 rounded text-center text-xs">→</kbd>
                        </div>
                        <p className="text-center">or</p>
                        <div className="grid grid-cols-3 gap-1 max-w-24 mx-auto">
                          <div></div>
                          <kbd className="bg-gray-700 p-1 rounded text-center text-xs">W</kbd>
                          <div></div>
                          <kbd className="bg-gray-700 p-1 rounded text-center text-xs">A</kbd>
                          <kbd className="bg-gray-700 p-1 rounded text-center text-xs">S</kbd>
                          <kbd className="bg-gray-700 p-1 rounded text-center text-xs">D</kbd>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Mobile Controls */}
                  <MobileControls 
                    onMove={handleMobileMove} 
                    disabled={gameState !== 'playing'}
                  />
                </div>
              </div>
            </div>
          )}

          {/* Winner Modal */}
          {gameState === 'finished' && room && room.winner && (
            <WinnerModal
              room={room}
              winner={room.winner}
              onPlayAgain={handlePlayAgain}
              onBackToLobby={handleBackToLobby}
              winTime={(Date.now() - gameStartTime) / 1000}
            />
          )}
        </div>
      </main>
    </div>
  );
}
