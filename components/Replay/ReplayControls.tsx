


import React, { useState, useEffect, useMemo } from 'react';
import { Snapshot } from '../../types/orchestration';
import { TimelineSlider } from './TimelineSlider';

interface ReplayControlsProps {
  snapshots: Snapshot[];
  onSnapshotSelect: (content: string) => void;
  onReset: () => void;
}

export const ReplayControls: React.FC<ReplayControlsProps> = ({ snapshots, onSnapshotSelect, onReset }) => {
  const [selectedIndex, setSelectedIndex] = useState(snapshots.length - 1);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    setSelectedIndex(snapshots.length - 1);
    onReset();
  }, [snapshots, onReset]);

  useEffect(() => {
    if (!isPlaying) return;

    if (selectedIndex >= snapshots.length - 1) {
        setIsPlaying(false);
        return;
    }

    const interval = setInterval(() => {
        setSelectedIndex(prev => {
            const nextIndex = prev + 1;
            if (nextIndex < snapshots.length) {
                onSnapshotSelect(snapshots[nextIndex].content);
                return nextIndex;
            }
            setIsPlaying(false);
            return prev;
        });
    }, 100);

    return () => clearInterval(interval);

  }, [isPlaying, selectedIndex, snapshots, onSnapshotSelect])

  const handleSeek = (index: number) => {
    if (isPlaying) setIsPlaying(false);
    setSelectedIndex(index);
    onSnapshotSelect(snapshots[index].content);
  }

  const handlePlayPause = () => {
      if (selectedIndex >= snapshots.length - 1 && !isPlaying) {
        setSelectedIndex(0);
        onSnapshotSelect(snapshots[0].content);
      }
      setIsPlaying(prev => !prev);
  }

  if (snapshots.length < 2) return null;

  return (
    <div className="p-3 bg-brand-bg rounded-lg mt-4 border border-brand-border">
      <div className="flex items-center space-x-3">
        <button onClick={handlePlayPause} className="p-1 text-brand-text-muted hover:text-brand-text">
            {isPlaying ? 
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/></svg> :
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>
            }
        </button>
         <button onClick={onReset} className="p-1 text-brand-text-muted hover:text-brand-text">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m22 2-7 20-4-9-9-4Z"/><path d="m22 2-11 11"/></svg>
        </button>
        <TimelineSlider
          snapshots={snapshots}
          currentIndex={selectedIndex}
          onSeek={handleSeek}
          isReplaying={isPlaying}
        />
      </div>
    </div>
  );
};