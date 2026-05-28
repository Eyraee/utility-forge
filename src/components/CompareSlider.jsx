// src/components/CompareSlider.jsx
import { useState, useRef, useEffect } from 'react';
import { MoveHorizontal } from 'lucide-react';

export default function CompareSlider({ original, modified }) {
  const [position, setPosition] = useState(50);
  const [isDragging, setIsDragging] = useState(false);
  const containerRef = useRef(null);

  const handleMove = (clientX) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = Math.max(0, Math.min(clientX - rect.left, rect.width));
    const percent = (x / rect.width) * 100;
    setPosition(percent);
  };

  const handleMouseDown = (e) => {
    setIsDragging(true);
    handleMove(e.clientX);
  };

  const handleTouchStart = (e) => {
    setIsDragging(true);
    handleMove(e.touches[0].clientX);
  };

  useEffect(() => {
    const handleMouseMove = (e) => {
      if (!isDragging) return;
      handleMove(e.clientX);
    };
    const handleTouchMove = (e) => {
      if (!isDragging) return;
      handleMove(e.touches[0].clientX);
    };
    const handleEnd = () => setIsDragging(false);

    if (isDragging) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('touchmove', handleTouchMove);
      window.addEventListener('mouseup', handleEnd);
      window.addEventListener('touchend', handleEnd);
    }

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('mouseup', handleEnd);
      window.removeEventListener('touchend', handleEnd);
    };
  }, [isDragging]);

  return (
    <div 
      ref={containerRef}
      className="relative w-full h-full overflow-hidden rounded-2xl select-none cursor-ew-resize group shadow-2xl"
      onMouseDown={handleMouseDown}
      onTouchStart={handleTouchStart}
    >
      {/* Background Image (Modified/After) */}
      <img 
        src={modified} 
        alt="Modified" 
        className="absolute inset-0 w-full h-full object-contain pointer-events-none"
      />

      {/* Foreground Image (Original/Before) clipped dynamically */}
      <img 
        src={original} 
        alt="Original" 
        className="absolute inset-0 w-full h-full object-contain pointer-events-none filter blur-[1px] opacity-80"
        style={{ clipPath: `polygon(0 0, ${position}% 0, ${position}% 100%, 0 100%)` }}
      />

      {/* The Draggable Handle */}
      <div 
        className="absolute top-0 bottom-0 w-1 bg-white/80 shadow-[0_0_10px_rgba(0,0,0,0.5)] z-10"
        style={{ left: `${position}%`, transform: 'translateX(-50%)' }}
      >
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-10 bg-white/20 backdrop-blur-xl border-2 border-white rounded-full flex items-center justify-center shadow-lg transition-transform group-hover:scale-110">
          <MoveHorizontal className="w-5 h-5 text-slate-800 drop-shadow-md" />
        </div>
      </div>
      
      {/* Badges */}
      <div className="absolute top-4 left-4 bg-black/50 backdrop-blur-md text-white text-xs font-bold px-3 py-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity">
        Original
      </div>
      <div className="absolute top-4 right-4 bg-blue-500/80 backdrop-blur-md text-white text-xs font-bold px-3 py-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity">
        Upscaled
      </div>
    </div>
  );
}