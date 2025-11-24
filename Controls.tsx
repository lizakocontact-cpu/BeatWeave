import React from 'react';
import { Button } from './Button';
import { Play, Pause, Video } from 'lucide-react';

interface ControlsProps {
  isPlaying: boolean;
  isRecording: boolean;
  progress: number; // 0 to 100
  onTogglePlay: () => void;
  onToggleRecording: () => void;
  hasAudio: boolean;
  onSeek: (value: number) => void;
}

export const Controls: React.FC<ControlsProps> = ({
  isPlaying,
  isRecording,
  progress,
  onTogglePlay,
  onToggleRecording,
  hasAudio,
  onSeek
}) => {
  
  return (
    <div className="w-full bg-surface p-4 rounded-xl border border-gray-800 space-y-4">
      {/* Interactive Seek Bar */}
      <div className="relative w-full h-4 group flex items-center">
        {/* Track Background */}
        <div className="absolute w-full h-1 bg-gray-700 rounded-full group-hover:h-2 transition-all duration-200" />
        
        {/* Filled Track */}
        <div 
          className="absolute h-1 bg-gradient-to-r from-primary to-secondary rounded-full group-hover:h-2 transition-all duration-200 pointer-events-none" 
          style={{ width: `${progress}%` }}
        />
        
        {/* Thumb (Invisible but interactive) */}
        <input 
            type="range" 
            min="0" 
            max="100" 
            step="0.1"
            value={progress || 0}
            onChange={(e) => onSeek(parseFloat(e.target.value))}
            disabled={!hasAudio}
            className="absolute w-full h-full opacity-0 cursor-pointer z-10 disabled:cursor-not-allowed" 
        />
        
        {/* Visual Thumb Hover Indicator */}
        <div 
            className="absolute h-3 w-3 bg-white rounded-full shadow-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none"
            style={{ left: `${progress}%`, transform: 'translateX(-50%)' }}
        />
      </div>

      <div className="flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Button 
            onClick={onTogglePlay} 
            disabled={!hasAudio}
            icon={isPlaying ? <Pause /> : <Play />}
          >
            {isPlaying ? 'Pause' : 'Play'}
          </Button>

          <Button 
            variant={isRecording ? 'danger' : 'secondary'}
            onClick={onToggleRecording}
            disabled={!hasAudio}
            className={isRecording ? 'animate-pulse' : ''}
            icon={isRecording ? <div className="w-3 h-3 bg-red-500 rounded-full" /> : <Video />}
          >
            {isRecording ? 'Stop' : 'Rec'}
          </Button>
        </div>
      </div>
    </div>
  );
};