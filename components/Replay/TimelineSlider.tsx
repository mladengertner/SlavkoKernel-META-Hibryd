


import React, { useState, useRef } from 'react';
import { Snapshot } from '../../types/orchestration';

interface TimelineSliderProps {
  snapshots: Snapshot[];
  currentIndex: number;
  onSeek: (index: number) => void;
  isReplaying: boolean;
}

export const TimelineSlider: React.FC<TimelineSliderProps> = ({
  snapshots,
  currentIndex,
  onSeek,
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!trackRef.current) return;
    const rect = trackRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const percentage = Math.max(0, Math.min(1, x / rect.width));
    const index = Math.round(percentage * (snapshots.length - 1));
    if (index !== currentIndex) {
      onSeek(index);
    }
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    setIsDragging(true);
    handleSeek(e);
  };
  const handleMouseUp = () => setIsDragging(false);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    handleSeek(e);
  };
  
  const getSnapshotPosition = (index: number) => (index / (snapshots.length - 1)) * 100;

  const formatTimestamp = (timestamp: number) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
  };

  return (
    <div className="flex-grow flex items-center h-10 px-2">
      <div
        ref={trackRef}
        className="relative w-full h-1.5 bg-brand-border rounded-full cursor-pointer flex items-center"
        onMouseMove={handleMouseMove}
        onMouseDown={handleMouseDown}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
      >
        <div className="absolute h-full bg-brand-primary rounded-full transition-all duration-100 linear" style={{ width: `${getSnapshotPosition(currentIndex)}%`}} />

        {snapshots.map((snapshot, index) => (
          <div
            key={snapshot.id}
            className="group absolute top-1/2 -translate-y-1/2 w-4 h-4 flex justify-center items-center"
            style={{ left: `${getSnapshotPosition(index)}%` }}
            onMouseEnter={() => setHoverIndex(index)}
            onMouseLeave={() => setHoverIndex(null)}
          >
            <div className={`w-2 h-2 bg-brand-text-muted rounded-full transition-all duration-200 ease-in-out relative z-[1] group-hover:scale-150 group-hover:bg-brand-text ${
                index === currentIndex ? 'scale-[1.8] bg-brand-primary shadow-[0_0_8px_theme(colors.brand-primary)]' : ''
              }`} />

            {hoverIndex === index && (
              <div className="absolute bottom-[150%] left-1/2 -translate-x-1/2 bg-brand-surface text-brand-text px-2.5 py-1.5 rounded-md border border-brand-border text-xs whitespace-nowrap shadow-lg z-10 pointer-events-none animate-tooltip-fade-in">
                <div className="font-semibold">
                  {formatTimestamp(snapshot.timestamp)}
                </div>
                <div className="text-brand-text-muted capitalize text-[11px]">
                  {snapshot.progress.phase.toLowerCase()}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};