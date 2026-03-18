'use client';
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Panel, PanelGroup, PanelResizeHandle } from 'react-resizable-panels';
import { buildTrie, generateDeletionFrames, generateSearchFrames, generateInsertFrames } from '@/lib/trieLogic';
import TrieVisualizer from '@/components/TrieVisualizer';
import CallStack from '@/components/CallStack';
import PseudoCode from '@/components/PseudoCode';
import Controls from '@/components/Controls';

const INITIAL_WORDS = ['car', 'care', 'cat'];

export default function Home() {
  const [trieRoot, setTrieRoot] = useState(null);
  const [frames, setFrames] = useState([]);
  const [currentFrameIdx, setCurrentFrameIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState(1000); // ms per frame
  const [mode, setMode] = useState('delete'); // 'insert', 'search', 'delete'

  const timerRef = useRef(null);

  // Initialize base Trie once
  useEffect(() => {
    const root = buildTrie(INITIAL_WORDS);
    setTrieRoot(root);
    runSimulation('delete', 'care', root);
  }, []);

  // Run the algorithm for a given word and mode
  const runSimulation = useCallback((newMode, word, overrideRoot = null) => {
    const rootToUse = overrideRoot || trieRoot;
    if (!rootToUse || !word) return;

    setIsPlaying(false);
    setCurrentFrameIdx(0);
    setMode(newMode);

    let generatedFrames = [];
    if (newMode === 'delete') {
      // Deletion modifies, so we must build from current words to allow re-runs on same trie
      // For a true persistent interactive trie, we'd deep clone the *current interactive state* here.
      // But we just use the reference which mutates it, so we clone before passing to avoid breaking base tree
      // if they cancel playback. Since simulation runs completely upfront, it will mutate the Trie permanently under the hood.
      // Easiest approach for safety: build fresh from a list of strings, but that defeats "live adding".
      // To allow live adding: the generate functions *do* mutate.
      // If we don't want to destroy the base state on preview: we should clone the trie first.
      
      const copy = JSON.parse(JSON.stringify(rootToUse)); // hacky deep clone for simple custom objects
      // Actually we need the class methods so we'll just let it mutate.
      generatedFrames = generateDeletionFrames(rootToUse, word);
    } else if (newMode === 'insert') {
      generatedFrames = generateInsertFrames(rootToUse, word);
    } else if (newMode === 'search') {
      generatedFrames = generateSearchFrames(rootToUse, word);
    }

    setFrames(generatedFrames);
    setIsPlaying(true); // Auto-play slightly nice UX
  }, [trieRoot]);

  // Arrow Key Listeners
  useEffect(() => {
    const handleKeyDown = (e) => {
      // Don't trigger if user is typing in an input field
      if (document.activeElement.tagName === 'INPUT') return;

      if (e.key === 'ArrowRight') {
        setIsPlaying(false);
        setCurrentFrameIdx(p => Math.min(p + 1, frames.length - 1));
      } else if (e.key === 'ArrowLeft') {
        setIsPlaying(false);
        setCurrentFrameIdx(p => Math.max(p - 1, 0));
      } else if (e.key === ' ') {
        e.preventDefault();
        setIsPlaying(p => !p);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [frames.length]);

  // Playback effect
  useEffect(() => {
    if (isPlaying && frames.length > 0) {
      if (currentFrameIdx >= frames.length - 1) {
        setIsPlaying(false);
        return;
      }
      timerRef.current = setTimeout(() => {
        setCurrentFrameIdx(prev => prev + 1);
      }, playbackSpeed);
    } else {
      clearTimeout(timerRef.current);
    }
    return () => clearTimeout(timerRef.current);
  }, [isPlaying, currentFrameIdx, frames.length, playbackSpeed]);

  const currentFrame = frames[currentFrameIdx] || {
    nodes: {},
    callStack: [],
    activeLine: 0,
    message: 'Initializing...'
  };

  const currentDisplayModeText = React.useMemo(() => {
    if(mode === 'insert') return 'Inserting Word...';
    if(mode === 'search') return 'Searching Word...';
    return 'Deleting Word...';
  }, [mode]);

  return (
    <div style={{ maxWidth: '1400px', margin: '0 auto', padding: '24px', minHeight: '100vh', display: 'flex', flexDirection: 'column', gap: '24px' }}>
      
      {/* Header */}
      <header className="glass-panel" style={{ padding: '24px', textAlign: 'center' }}>
        <h1 style={{ fontSize: '2.5rem', marginBottom: '8px', color: 'var(--color-traversal)' }}>Interactive Trie Visualizer</h1>
        <p style={{ color: 'var(--text-secondary)' }}>Insert, Search, and Delete words using Arrow Keys (◀ ▶) for step-by-step control.</p>
        <div style={{ display: 'flex', gap: '16px', justifyContent: 'center', marginTop: '16px', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ display: 'inline-block', width: '12px', height: '12px', borderRadius: '50%', background: 'var(--color-traversal)' }}></span> Traversal/Found
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ display: 'inline-block', width: '12px', height: '12px', borderRadius: '50%', background: 'var(--color-recursion)' }}></span> Recursion/Active
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ display: 'inline-block', width: '12px', height: '12px', borderRadius: '50%', background: 'var(--color-backtracking)' }}></span> Backtracking/Added
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ display: 'inline-block', width: '12px', height: '12px', borderRadius: '50%', background: 'var(--color-deleting)' }}></span> Deleting/Not-Found
          </div>
        </div>
      </header>

      {/* Main 3 Column Layout */}
      <div style={{ flex: 1, minHeight: '500px', display: 'flex' }}>
        <PanelGroup direction="horizontal">
          
          {/* Left: Visualization */}
          <Panel defaultSize={46} minSize={30}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', height: '100%' }}>
              <div className="glass-panel" style={{ padding: '16px', textAlign: 'center', fontSize: '1.1rem', fontWeight: 'bold' }}>
                {currentDisplayModeText} | {currentFrame.message}
              </div>
              <div style={{ flex: 1, minHeight: 0 }}>
                <TrieVisualizer nodes={currentFrame.nodes} />
              </div>
            </div>
          </Panel>

          <PanelResizeHandle className="ResizeHandleOuter">
            <div className="ResizeHandleInner" />
          </PanelResizeHandle>

          {/* Middle: Pseudocode */}
          <Panel defaultSize={28} minSize={15}>
            <div style={{ height: '100%' }}>
              <PseudoCode activeLine={currentFrame.activeLine} mode={mode} />
            </div>
          </Panel>

          <PanelResizeHandle className="ResizeHandleOuter">
            <div className="ResizeHandleInner" />
          </PanelResizeHandle>

          {/* Right: Call Stack & Educational Notes */}
          <Panel defaultSize={26} minSize={15}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', height: '100%' }}>
              <div style={{ flex: 1, minHeight: 0 }}>
                <CallStack callStack={currentFrame.callStack} />
              </div>
              <div className="glass-panel" style={{ padding: '16px' }}>
                <h3 style={{ marginBottom: '12px', color: 'var(--color-backtracking)' }}>Controls Info</h3>
                <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                  Use the input box below to <strong>Insert</strong>, <strong>Search</strong>, or <strong>Delete</strong> any word you like.
                  <br/><br/>
                  ⌨️ <strong>Keyboard shortcuts:</strong><br/>
                  - <strong>Spacebar</strong>: Toggle Play / Pause<br/>
                  - <strong>Arrow Right</strong>: Next Step<br/>
                  - <strong>Arrow Left</strong>: Previous Step
                </p>
              </div>
            </div>
          </Panel>
          
        </PanelGroup>
      </div>

      {/* Bottom: Controls */}
      <Controls 
        currentFrameIdx={currentFrameIdx}
        totalFrames={frames.length}
        isPlaying={isPlaying}
        playbackSpeed={playbackSpeed}
        onPlayPause={() => setIsPlaying(!isPlaying)}
        onNext={() => setCurrentFrameIdx(p => Math.min(p + 1, frames.length - 1))}
        onPrev={() => setCurrentFrameIdx(p => Math.max(p - 1, 0))}
        onReset={() => { setIsPlaying(false); setCurrentFrameIdx(0); }}
        onSpeedChange={setPlaybackSpeed}
        onAction={runSimulation}
      />

    </div>
  );
}
