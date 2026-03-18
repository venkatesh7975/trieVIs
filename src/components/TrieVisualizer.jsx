'use client';

import React, { useMemo } from 'react';

/**
 * Calculates tree coordinates.
 */
function calculateLayout(nodesObj) {
  if (!nodesObj || Object.keys(nodesObj).length === 0) return { nodes: [], edges: [] };

  // Find root
  let rootId = Object.values(nodesObj).find(n => !n.parentId)?.id;
  if (!rootId) return { nodes: [], edges: [] };

  const layout = {}; // id -> { x, y }
  const levelHeight = 80;
  const nodeSpacing = 60;

  // 1. Calculate subtree widths and depths
  const subTreeWidths = {};
  function calcWidths(id) {
    const node = nodesObj[id];
    if (!node || node.childrenIds.length === 0) {
      subTreeWidths[id] = nodeSpacing;
      return nodeSpacing;
    }
    let w = 0;
    for (const c of node.childrenIds) {
      w += calcWidths(c);
    }
    subTreeWidths[id] = w;
    return w;
  }
  calcWidths(rootId);

  // 2. Assign coordinates
  function assignCoords(id, xTotalOffset, depth) {
    const node = nodesObj[id];
    layout[id] = {
      x: xTotalOffset + subTreeWidths[id] / 2,
      y: depth * levelHeight + 40,
    };
    let childXOffset = xTotalOffset;
    for (const c of node.childrenIds) {
      assignCoords(c, childXOffset, depth + 1);
      childXOffset += subTreeWidths[c];
    }
  }
  assignCoords(rootId, 0, 0);

  // Extract edges and nodes arrays
  const edges = [];
  const renderNodes = [];
  
  Object.keys(nodesObj).forEach(id => {
    const n = nodesObj[id];
    renderNodes.push({ ...n, ...layout[id] });
    n.childrenIds.forEach(childId => {
       edges.push({
         id: `${id}-${childId}`,
         x1: layout[id].x,
         y1: layout[id].y,
         x2: layout[childId].x,
         y2: layout[childId].y,
         state: nodesObj[childId].state // edge takes child's state
       });
    });
  });

  return { nodes: renderNodes, edges, viewBoxWidth: subTreeWidths[rootId] };
}

export default function TrieVisualizer({ nodes }) {
  const { nodes: renderNodes, edges, viewBoxWidth } = useMemo(() => calculateLayout(nodes), [nodes]);

  const getColor = (state) => {
    switch (state) {
      case 'traversal': return 'var(--color-traversal)'; // Green
      case 'recursion': return 'var(--color-recursion)'; // Blue
      case 'deleting': return 'var(--color-deleting)';   // Red
      case 'backtracking': return 'var(--color-backtracking)'; // Yellow
      case 'inactive': 
      default: return 'var(--color-inactive)';
    }
  };

  const getEdgeColor = (state) => {
    if (state === 'traversal' || state === 'recursion') return 'var(--color-recursion)';
    if (state === 'backtracking') return 'var(--color-backtracking)';
    if (state === 'deleting') return 'var(--color-deleting)';
    return 'var(--color-edge)';
  };

  const vw = Math.max(viewBoxWidth, 400);

  return (
    <div className="glass-panel" style={{ width: '100%', height: '100%', minHeight: "400px", overflow: "hidden", display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
      <svg width="100%" height="100%" viewBox={`0 0 ${vw} ${vw}`} preserveAspectRatio="xMidYMin meet">
        {edges.map(e => (
          <line
            key={e.id}
            x1={e.x1} y1={e.y1}
            x2={e.x2} y2={e.y2}
            stroke={getEdgeColor(e.state)}
            strokeWidth="3"
            strokeLinecap="round"
            style={{ transition: 'all 0.5s ease' }}
          />
        ))}

        {renderNodes.map(n => (
          <g key={n.id} style={{ transition: 'all 0.5s ease', transform: `translate(${n.x}px, ${n.y}px)` }}>
            <circle
              r="20"
              fill={getColor(n.state)}
              stroke={n.isEnd ? '#fff' : 'transparent'}
              strokeWidth={n.isEnd ? 2 : 0}
            />
            {n.isEnd && (
              <text x="14" y="-14" fill="#fff" fontSize="16" fontWeight="bold">*</text>
            )}
            <text x="0" y="5" textAnchor="middle" fill="#fff" fontSize="16" fontWeight="600" fontFamily="var(--font-mono)">
              {n.char === 'ROOT' ? 'R' : n.char}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}
