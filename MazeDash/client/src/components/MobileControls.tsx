import { Button } from '@/components/ui/button';

interface MobileControlsProps {
  onMove: (direction: string) => void;
  disabled?: boolean;
}

export default function MobileControls({ onMove, disabled = false }: MobileControlsProps) {
  const handleMove = (direction: string) => {
    if (!disabled) {
      onMove(direction);
    }
  };

  return (
    <div className="md:hidden bg-surface rounded-xl p-4 border border-gray-700">
      <h3 className="text-lg font-semibold mb-3 text-center">Touch Controls</h3>
      <div className="grid grid-cols-3 gap-2 max-w-48 mx-auto">
        <div></div>
        <Button
          onMouseDown={() => handleMove('up')}
          onTouchStart={() => handleMove('up')}
          disabled={disabled}
          variant="secondary"
          className="aspect-square bg-gray-700 hover:bg-gray-600 active:bg-gray-500 text-2xl"
          data-testid="mobile-up"
        >
          ↑
        </Button>
        <div></div>
        
        <Button
          onMouseDown={() => handleMove('left')}
          onTouchStart={() => handleMove('left')}
          disabled={disabled}
          variant="secondary"
          className="aspect-square bg-gray-700 hover:bg-gray-600 active:bg-gray-500 text-2xl"
          data-testid="mobile-left"
        >
          ←
        </Button>
        <Button
          onMouseDown={() => handleMove('down')}
          onTouchStart={() => handleMove('down')}
          disabled={disabled}
          variant="secondary"
          className="aspect-square bg-gray-700 hover:bg-gray-600 active:bg-gray-500 text-2xl"
          data-testid="mobile-down"
        >
          ↓
        </Button>
        <Button
          onMouseDown={() => handleMove('right')}
          onTouchStart={() => handleMove('right')}
          disabled={disabled}
          variant="secondary"
          className="aspect-square bg-gray-700 hover:bg-gray-600 active:bg-gray-500 text-2xl"
          data-testid="mobile-right"
        >
          →
        </Button>
      </div>
    </div>
  );
}