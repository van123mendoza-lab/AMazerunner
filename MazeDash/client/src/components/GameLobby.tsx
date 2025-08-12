import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import type { Room, Player } from '@shared/schema';

interface GameLobbyProps {
  room: Room;
  currentPlayer: Player;
  onStartGame: () => void;
  onLeaveRoom: () => void;
  onCopyRoomCode: () => void;
}

export default function GameLobby({ room, currentPlayer, onStartGame, onLeaveRoom, onCopyRoomCode }: GameLobbyProps) {
  const canStartGame = currentPlayer.isHost && room.players.length >= 2;

  return (
    <div className="space-y-6">
      <Card className="bg-surface border-gray-700">
        <CardContent className="p-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
            <div className="space-y-2">
              <h2 className="text-2xl font-bold">Game Lobby</h2>
              <div className="flex items-center space-x-4">
                <span className="text-text-secondary">Room Code:</span>
                <span className="bg-gray-800 px-4 py-2 rounded-lg font-mono text-xl tracking-wider" data-testid="text-room-code">
                  {room.code}
                </span>
                <Button 
                  onClick={onCopyRoomCode}
                  variant="ghost"
                  className="text-primary hover:text-indigo-400 text-sm"
                  data-testid="button-copy-code"
                >
                  Copy
                </Button>
              </div>
            </div>
            
            <div className="flex space-x-3">
              {currentPlayer.isHost && (
                <Button 
                  onClick={onStartGame}
                  disabled={!canStartGame}
                  className="bg-accent hover:bg-yellow-500 text-gray-900 font-medium"
                  data-testid="button-start-race"
                >
                  Start Race
                </Button>
              )}
              <Button 
                onClick={onLeaveRoom}
                variant="secondary"
                className="bg-gray-700 hover:bg-gray-600"
                data-testid="button-leave-room"
              >
                {currentPlayer.isHost ? 'Cancel' : 'Leave'}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Players List */}
      <Card className="bg-surface border-gray-700">
        <CardContent className="p-6">
          <h3 className="text-lg font-semibold mb-4">
            Players <span data-testid="text-player-count">({room.players.length})</span>
          </h3>
          <div className="space-y-3">
            {room.players.map((player) => (
              <div key={player.id} className="flex items-center justify-between p-3 bg-gray-800 rounded-lg" data-testid={`player-${player.id}`}>
                <div className="flex items-center space-x-3">
                  <div 
                    className="w-6 h-6 rounded border-2 border-white"
                    style={{ backgroundColor: player.color }}
                  />
                  <span>{player.name}</span>
                  {player.isHost && <span className="text-accent text-sm font-medium">HOST</span>}
                </div>
                <span className="text-text-secondary text-sm">Ready</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Game Instructions */}
      <Card className="bg-surface border-gray-700">
        <CardContent className="p-6">
          <h3 className="text-lg font-semibold mb-3">How to Play</h3>
          <div className="grid md:grid-cols-2 gap-4 text-sm text-text-secondary">
            <div className="space-y-2">
              <p>• Use <kbd className="bg-gray-700 px-2 py-1 rounded text-xs">Arrow Keys</kbd> or <kbd className="bg-gray-700 px-2 py-1 rounded text-xs">WASD</kbd> to move</p>
              <p>• Navigate through the randomly generated maze</p>
            </div>
            <div className="space-y-2">
              <p>• First player to reach the <span className="text-secondary">green exit</span> wins</p>
              <p>• Each round lasts 5-10 seconds</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {!canStartGame && currentPlayer.isHost && (
        <div className="text-center text-text-secondary text-sm">
          Need at least 2 players to start the game
        </div>
      )}
    </div>
  );
}
