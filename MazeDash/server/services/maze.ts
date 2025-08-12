export interface MazeCell {
  x: number;
  y: number;
  walls: {
    top: boolean;
    right: boolean;
    bottom: boolean;
    left: boolean;
  };
  visited: boolean;
}

export class MazeGenerator {
  private width: number;
  private height: number;
  private maze: MazeCell[][];

  constructor(width: number = 15, height: number = 15) {
    this.width = width;
    this.height = height;
    this.maze = [];
  }

  generate(): number[][] {
    // Initialize maze grid
    this.initializeMaze();
    
    // Generate maze using recursive backtracking
    const stack: MazeCell[] = [];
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

    // Convert to simple grid format (0 = path, 1 = wall)
    return this.convertToGrid();
  }

  private initializeMaze(): void {
    this.maze = [];
    for (let y = 0; y < this.height; y++) {
      this.maze[y] = [];
      for (let x = 0; x < this.width; x++) {
        this.maze[y][x] = {
          x,
          y,
          walls: { top: true, right: true, bottom: true, left: true },
          visited: false,
        };
      }
    }
  }

  private getUnvisitedNeighbors(cell: MazeCell): MazeCell[] {
    const neighbors: MazeCell[] = [];
    const { x, y } = cell;

    // Top
    if (y > 0 && !this.maze[y - 1][x].visited) {
      neighbors.push(this.maze[y - 1][x]);
    }
    // Right
    if (x < this.width - 1 && !this.maze[y][x + 1].visited) {
      neighbors.push(this.maze[y][x + 1]);
    }
    // Bottom
    if (y < this.height - 1 && !this.maze[y + 1][x].visited) {
      neighbors.push(this.maze[y + 1][x]);
    }
    // Left
    if (x > 0 && !this.maze[y][x - 1].visited) {
      neighbors.push(this.maze[y][x - 1]);
    }

    return neighbors;
  }

  private removeWall(current: MazeCell, next: MazeCell): void {
    const dx = current.x - next.x;
    const dy = current.y - next.y;

    if (dx === 1) { // Current is to the right of next
      current.walls.left = false;
      next.walls.right = false;
    } else if (dx === -1) { // Current is to the left of next
      current.walls.right = false;
      next.walls.left = false;
    }

    if (dy === 1) { // Current is below next
      current.walls.top = false;
      next.walls.bottom = false;
    } else if (dy === -1) { // Current is above next
      current.walls.bottom = false;
      next.walls.top = false;
    }
  }

  private convertToGrid(): number[][] {
    // Create a larger grid to represent walls and paths
    const gridWidth = this.width * 2 + 1;
    const gridHeight = this.height * 2 + 1;
    const grid: number[][] = [];

    // Initialize with walls
    for (let y = 0; y < gridHeight; y++) {
      grid[y] = [];
      for (let x = 0; x < gridWidth; x++) {
        grid[y][x] = 1; // Wall
      }
    }

    // Carve out paths
    for (let y = 0; y < this.height; y++) {
      for (let x = 0; x < this.width; x++) {
        const cell = this.maze[y][x];
        const gridX = x * 2 + 1;
        const gridY = y * 2 + 1;

        // Cell itself is always a path
        grid[gridY][gridX] = 0;

        // Remove walls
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

    // Ensure start position is clear
    grid[1][1] = 0;
    
    // Ensure exit position is clear (bottom right)
    const exitY = gridHeight - 2;
    const exitX = gridWidth - 2;
    grid[exitY][exitX] = 2; // 2 = exit

    return grid;
  }

  static isValidMove(maze: number[][], x: number, y: number): boolean {
    if (y < 0 || y >= maze.length || x < 0 || x >= maze[0].length) {
      return false;
    }
    return maze[y][x] !== 1; // Not a wall
  }

  static isExit(maze: number[][], x: number, y: number): boolean {
    if (y < 0 || y >= maze.length || x < 0 || x >= maze[0].length) {
      return false;
    }
    return maze[y][x] === 2; // Exit cell
  }
}
