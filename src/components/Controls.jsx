'use client';
import React, { useState } from 'react';

export default function Controls({
  currentFrameIdx,
  totalFrames,
  isPlaying,
  playbackSpeed,
  onPlayPause,
  onNext,
  onPrev,
  onReset,
  onSpeedChange,
  onAction
}) {

  const [customWord, setCustomWord] = useState('');

  const handleAction = (mode) => {
    if (!customWord.trim()) return;
    onAction(mode, customWord.trim().toLowerCase());
    setCustomWord('');
  };

  return (
    <div className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
      
      {/* Custom Inputs */}
      <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center' }}>
        <input 
          type="text" 
          placeholder="Enter a word..."
          value={customWord}
          onChange={(e) => setCustomWord(e.target.value)}
          onKeyDown={(e) => { if(e.key === 'Enter') handleAction('insert'); }}
          style={{
            padding: '10px 16px',
            borderRadius: 'var(--radius-sm)',
            border: '1px solid var(--border-glass)',
            background: 'rgba(0,0,0,0.3)',
            color: 'white',
            fontFamily: 'var(--font-mono)',
            outline: 'none',
            minWidth: '200px'
          }}
        />
        <button 
          onClick={() => handleAction('insert')}
          style={{ padding: '10px 20px', background: 'var(--color-traversal)', borderRadius: 'var(--radius-sm)', fontWeight: 'bold' }}>
          Insert
        </button>
        <button 
          onClick={() => handleAction('search')}
          style={{ padding: '10px 20px', background: 'var(--color-recursion)', borderRadius: 'var(--radius-sm)', fontWeight: 'bold' }}>
          Search
        </button>
        <button 
          onClick={() => handleAction('delete')}
          style={{ padding: '10px 20px', background: 'var(--color-deleting)', borderRadius: 'var(--radius-sm)', fontWeight: 'bold' }}>
          Delete
        </button>
      </div>

      {/* Progress & Speed */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
        <input 
          type="range" 
          min="0" 
          max={totalFrames > 0 ? totalFrames - 1 : 0} 
          value={currentFrameIdx} 
          readOnly
          style={{ flex: 1, accentColor: 'var(--color-traversal)' }}
        />
        <div style={{ fontFamily: 'var(--font-mono)', minWidth: '80px', textAlign: 'right' }}>
          {totalFrames > 0 ? currentFrameIdx + 1 : 0} / {totalFrames}
        </div>
      </div>

      {/* Playback Controls */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button 
            onClick={onReset}
            style={{ padding: '8px 16px', background: 'var(--color-inactive)', borderRadius: 'var(--radius-sm)' }}>
            ⏮ Reset
          </button>
          <button 
            onClick={onPrev}
            style={{ padding: '8px 16px', background: 'rgba(255,255,255,0.1)', borderRadius: 'var(--radius-sm)' }}>
            &lt; Prev (◀)
          </button>
          <button 
            onClick={onPlayPause}
            style={{ padding: '8px 24px', background: 'var(--color-recursion)', borderRadius: 'var(--radius-sm)', fontWeight: 'bold', minWidth: '100px' }}>
            {isPlaying ? '⏸ Pause' : '▶ Play'}
          </button>
          <button 
            onClick={onNext}
            style={{ padding: '8px 16px', background: 'rgba(255,255,255,0.1)', borderRadius: 'var(--radius-sm)' }}>
            Next (▶)
          </button>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{color: 'var(--text-secondary)'}}>Speed:</span>
          {Object.entries({ '0.5x': 2000, '1x': 1000, '2x': 500, '4x': 250 }).map(([label, speed]) => (
            <button
              key={label}
              onClick={() => onSpeedChange(speed)}
              style={{
                padding: '4px 8px',
                borderRadius: '4px',
                background: playbackSpeed === speed ? 'var(--color-recursion)' : 'rgba(255,255,255,0.05)'
              }}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

    </div>
  );
}
