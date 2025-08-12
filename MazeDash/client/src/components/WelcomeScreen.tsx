import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';

interface WelcomeScreenProps {
  onCreateRoom: (playerName: string) => void;
  onJoinRoom: (roomCode: string, playerName: string) => void;
  isConnected: boolean;
}

export default function WelcomeScreen({ onCreateRoom, onJoinRoom, isConnected }: WelcomeScreenProps) {
  const [roomCode, setRoomCode] = useState('');
  const [hostPlayerName, setHostPlayerName] = useState('');
  const [joinPlayerName, setJoinPlayerName] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const [isJoining, setIsJoining] = useState(false);

  const handleCreateRoom = () => {
    if (hostPlayerName.trim() && !isCreating) {
      setIsCreating(true);
      onCreateRoom(hostPlayerName.trim());
      // Reset after a delay to prevent spam clicking
      setTimeout(() => setIsCreating(false), 2000);
    }
  };

  const handleJoinRoom = () => {
    if (roomCode.trim() && joinPlayerName.trim() && !isJoining) {
      setIsJoining(true);
      onJoinRoom(roomCode.trim().toUpperCase(), joinPlayerName.trim());
      // Reset after a delay to prevent spam clicking
      setTimeout(() => setIsJoining(false), 2000);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[70vh] space-y-8">
      <div className="text-center space-y-4">
        <h2 className="text-4xl font-bold text-text-primary">Welcome to Maze Race!</h2>
        <p className="text-lg text-text-secondary max-w-2xl">
          Fast-paced multiplayer maze racing. Create a room or join with a code. First to reach the green exit wins!
        </p>
        <div className="text-sm text-text-secondary">
          <span className={isConnected ? "text-secondary" : "text-red-500"}>
            {isConnected ? "Connected" : "Connecting..."}
          </span>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6 w-full max-w-2xl">
        {/* Host Game Card */}
        <Card className="bg-surface border-gray-700 hover:border-primary transition-colors">
          <CardContent className="p-6">
            <div className="text-center space-y-4">
              <div className="w-16 h-16 bg-primary/20 rounded-full flex items-center justify-center mx-auto">
                <span className="text-primary text-2xl font-bold">H</span>
              </div>
              <h3 className="text-xl font-semibold">Host Game</h3>
              <p className="text-text-secondary text-sm">Create a new room and invite players</p>
              <div className="space-y-3">
                <Input
                  type="text"
                  placeholder="Your name"
                  value={hostPlayerName}
                  onChange={(e) => setHostPlayerName(e.target.value)}
                  className="bg-gray-800 border-gray-600 text-center"
                  maxLength={20}
                  data-testid="input-host-name"
                />
                <Button 
                  onClick={handleCreateRoom}
                  disabled={!hostPlayerName.trim() || !isConnected || isCreating}
                  className="w-full bg-primary hover:bg-indigo-600 text-white"
                  data-testid="button-create-room"
                >
                  {isCreating ? 'Creating...' : 'Create Room'}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Join Game Card */}
        <Card className="bg-surface border-gray-700 hover:border-secondary transition-colors">
          <CardContent className="p-6">
            <div className="text-center space-y-4">
              <div className="w-16 h-16 bg-secondary/20 rounded-full flex items-center justify-center mx-auto">
                <span className="text-secondary text-2xl font-bold">J</span>
              </div>
              <h3 className="text-xl font-semibold">Join Game</h3>
              <p className="text-text-secondary text-sm">Enter a room code to join</p>
              <div className="space-y-3">
                <Input
                  type="text"
                  placeholder="Your name"
                  value={joinPlayerName}
                  onChange={(e) => setJoinPlayerName(e.target.value)}
                  className="bg-gray-800 border-gray-600 text-center"
                  maxLength={20}
                  data-testid="input-join-name"
                />
                <Input 
                  type="text" 
                  placeholder="Enter room code"
                  value={roomCode}
                  onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
                  className="bg-gray-800 border-gray-600 text-center text-lg font-mono tracking-wider uppercase"
                  maxLength={6}
                  data-testid="input-room-code"
                />
                <Button 
                  onClick={handleJoinRoom}
                  disabled={!roomCode.trim() || !joinPlayerName.trim() || !isConnected || isJoining}
                  className="w-full bg-secondary hover:bg-emerald-600 text-white"
                  data-testid="button-join-room"
                >
                  {isJoining ? 'Joining...' : 'Join Room'}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
