import { Button } from '@/components/ui/button';
import type { Player, Room } from '@shared/schema';

interface WinnerModalProps {
  room: Room;
  winner: Player;
  onPlayAgain: () => void;
  onBackToLobby: () => void;
  winTime: number;
}

export default function WinnerModal({ room, winner, onPlayAgain, onBackToLobby, winTime }: WinnerModalProps) {
  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50" data-testid="winner-modal">
      <div className="bg-surface rounded-2xl p-8 mx-4 max-w-md w-full border border-gray-700 text-center">
        <div className="space-y-6">
          <div className="space-y-4">
            <div className="text-6xl">🏆</div>
            <h2 className="text-3xl font-bold text-accent">Winner!</h2>
            <div className="flex items-center justify-center space-x-3">
              <div 
                className="w-8 h-8 rounded border-2 border-white"
                style={{ backgroundColor: winner.color }}
              />
              <span className="text-xl font-semibold" data-testid="text-winner-name">
                {winner.name}
              </span>
            </div>
            <p className="text-text-secondary">
              Completed the maze in <span data-testid="text-win-time">{winTime.toFixed(1)}</span> seconds!
            </p>
          </div>
          
          <div className="space-y-3">
            <Button 
              onClick={onPlayAgain}
              className="w-full bg-primary hover:bg-indigo-600 text-white font-medium"
              data-testid="button-play-again"
            >
              Play Again
            </Button>
            <Button 
              onClick={onBackToLobby}
              variant="secondary"
              className="w-full bg-gray-700 hover:bg-gray-600 text-white font-medium"
              data-testid="button-back-lobby"
            >
              Back to Lobby
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
