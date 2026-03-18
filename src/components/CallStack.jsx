'use client';
import React from 'react';

export default function CallStack({ callStack }) {
  // We want the most recent call at the top visually
  const reversedStack = [...(callStack || [])].reverse();

  return (
    <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}>
      <div style={{ padding: '16px', borderBottom: '1px solid var(--border-glass)' }}>
        <h3 style={{ margin: 0 }}>Call Stack</h3>
      </div>
      
      <div style={{ padding: '16px', overflowY: 'auto', flex: 1, display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {reversedStack.length === 0 ? (
          <div style={{ color: 'var(--text-secondary)', textAlign: 'center', marginTop: '20px' }}>
            Stack is empty
          </div>
        ) : (
          reversedStack.map((frame, idx) => (
            <div 
              key={frame.id || idx}
              style={{
                padding: '12px',
                borderRadius: 'var(--radius-sm)',
                background: frame.isActive ? 'rgba(59, 130, 246, 0.2)' : 'rgba(255, 255, 255, 0.05)',
                border: frame.isActive ? '1px solid var(--color-recursion)' : '1px solid var(--border-glass)',
                fontFamily: 'var(--font-mono)',
                fontSize: '0.9rem',
                transition: 'all 0.3s ease',
                transform: frame.isActive ? 'translateX(5px)' : 'none',
              }}
            >
              remove('{frame.nodeChar}', "{frame.word}", {frame.depth})
            </div>
          ))
        )}
      </div>
    </div>
  );
}
