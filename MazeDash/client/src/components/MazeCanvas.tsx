import { useEffect, useRef } from 'react';
import { MazeRenderer } from '@/lib/maze';
import type { Room, Player } from '@shared/schema';

interface MazeCanvasProps {
  room: Room;
  currentPlayer: Player;
}

export default function MazeCanvas({ room, currentPlayer }: MazeCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rendererRef = useRef<MazeRenderer | null>(null);

  useEffect(() => {
    if (canvasRef.current && !rendererRef.current) {
      rendererRef.current = new MazeRenderer(canvasRef.current);
    }
  }, []);

  useEffect(() => {
    if (rendererRef.current && room.maze) {
      // Calculate optimal cell size based on container and screen size
      const container = canvasRef.current?.parentElement;
      if (container && room.maze) {
        const containerWidth = container.clientWidth - 32; // Account for padding
        const isMobile = window.innerWidth < 768;
        const maxHeight = isMobile ? window.innerHeight * 0.5 : Math.min(600, window.innerHeight * 0.6);
        
        const cellSizeByWidth = Math.floor(containerWidth / room.maze[0].length);
        const cellSizeByHeight = Math.floor(maxHeight / room.maze.length);
        
        // Adjust cell size for mobile devices
        const minCellSize = isMobile ? 8 : 12;
        const maxCellSize = isMobile ? 20 : 25;
        const cellSize = Math.max(minCellSize, Math.min(maxCellSize, Math.min(cellSizeByWidth, cellSizeByHeight)));
        
        rendererRef.current.setCellSize(cellSize);
      }
      
      rendererRef.current.render(room.maze, room.players);
    }
  }, [room.maze, room.players]);

  if (!room.maze) {
    return (
      <div className="bg-surface rounded-xl p-4 border border-gray-700">
        <div className="flex items-center justify-center h-64">
          <div className="text-text-secondary">Loading maze...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-surface rounded-xl p-4 border border-gray-700">
      <div className="w-full max-w-2xl mx-auto">
        <canvas 
          ref={canvasRef}
          className="border border-gray-600 rounded-lg max-w-full h-auto"
          data-testid="maze-canvas"
        />
      </div>
      
      {/* Legend */}
      <div className="mt-4 flex flex-wrap items-center justify-center gap-4 text-sm">
        <div className="flex items-center space-x-2">
          <div className="w-4 h-4 bg-gray-700 border border-gray-600 rounded-sm"></div>
          <span className="text-text-secondary">Wall</span>
        </div>
        <div className="flex items-center space-x-2">
          <div className="w-4 h-4 bg-white rounded-sm"></div>
          <span className="text-text-secondary">Path</span>
        </div>
        <div className="flex items-center space-x-2">
          <div className="w-4 h-4 bg-secondary rounded-sm"></div>
          <span className="text-text-secondary">Exit</span>
        </div>
        <div className="flex items-center space-x-2">
          <div 
            className="w-4 h-4 rounded-sm border border-white"
            style={{ backgroundColor: currentPlayer.color }}
          ></div>
          <span className="text-text-secondary">You</span>
        </div>
      </div>
    </div>
  );
}
