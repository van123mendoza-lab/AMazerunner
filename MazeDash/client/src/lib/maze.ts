export interface Position {
  x: number;
  y: number;
}

export class MazeRenderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private cellSize: number = 20;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d')!;
  }

  public render(maze: number[][], players: any[]): void {
    const width = maze[0].length * this.cellSize;
    const height = maze.length * this.cellSize;
    
    // Set canvas size
    this.canvas.width = width;
    this.canvas.height = height;

    // Clear canvas
    this.ctx.fillStyle = '#111827'; // bg-gray-900
    this.ctx.fillRect(0, 0, width, height);

    // Draw maze
    for (let y = 0; y < maze.length; y++) {
      for (let x = 0; x < maze[y].length; x++) {
        const cellX = x * this.cellSize;
        const cellY = y * this.cellSize;

        switch (maze[y][x]) {
          case 0: // Path
            this.ctx.fillStyle = '#FFFFFF';
            this.ctx.fillRect(cellX, cellY, this.cellSize, this.cellSize);
            break;
          case 1: // Wall
            this.ctx.fillStyle = '#374151'; // bg-gray-700
            this.ctx.strokeStyle = '#4B5563'; // border-gray-600
            this.ctx.fillRect(cellX, cellY, this.cellSize, this.cellSize);
            this.ctx.strokeRect(cellX, cellY, this.cellSize, this.cellSize);
            break;
          case 2: // Exit
            this.ctx.fillStyle = '#10B981'; // bg-emerald-500
            this.ctx.fillRect(cellX, cellY, this.cellSize, this.cellSize);
            break;
        }
      }
    }

    // Draw players
    players.forEach(player => {
      const centerX = player.x * this.cellSize + this.cellSize / 2;
      const centerY = player.y * this.cellSize + this.cellSize / 2;
      const radius = this.cellSize / 3;

      // Draw player circle
      this.ctx.fillStyle = player.color;
      this.ctx.beginPath();
      this.ctx.arc(centerX, centerY, radius, 0, 2 * Math.PI);
      this.ctx.fill();

      // Player border
      this.ctx.strokeStyle = '#FFFFFF';
      this.ctx.lineWidth = 2;
      this.ctx.stroke();

      // Draw player name above the circle
      if (player.name) {
        this.ctx.fillStyle = '#FFFFFF';
        this.ctx.strokeStyle = '#000000';
        this.ctx.lineWidth = 3;
        this.ctx.textAlign = 'center';
        this.ctx.textBaseline = 'bottom';
        
        // Adjust font size based on cell size
        const fontSize = Math.max(10, Math.min(14, this.cellSize * 0.6));
        this.ctx.font = `bold ${fontSize}px Arial`;
        
        const textY = centerY - radius - 4;
        
        // Draw text outline for better visibility
        this.ctx.strokeText(player.name, centerX, textY);
        this.ctx.fillText(player.name, centerX, textY);
      }
    });
  }

  public setCellSize(size: number): void {
    this.cellSize = size;
  }
}
