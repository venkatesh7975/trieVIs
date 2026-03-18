'use client';
import React from 'react';

const PSEUDO_CODE_DELETE = [
/*0*/  `delete(node, word, depth):`,
/*1*/  `    if node == null`,
/*2*/  `        return false`,
/*3*/  ``,
/*4*/  `    if depth == len(word)`,
/*5*/  `        node.isEnd = false`,
/*6*/  `        return node has no children`,
/*7*/  ``,
/*8*/  `    char = word[depth]`,
/*9*/  ``,
/*10*/ `    if delete(node.children[char], word, depth+1)`,
/*11*/ `        remove node.children[char]`,
/*12*/ ``,
/*13*/ `        if node has no children and node.isEnd == false`,
/*14*/ `            return true`,
/*15*/ ``,
/*16*/ `    return false`
];

const PSEUDO_CODE_INSERT = [
/*0*/  `insert(node, word, depth):`,
/*1*/  `    if node == null`,
/*2*/  `        return`,
/*3*/  ``,
/*4*/  `    if depth == len(word)`,
/*5*/  `        node.isEnd = true`,
/*6*/  `        return`,
/*7*/  ``,
/*8*/  `    char = word[depth]`,
/*9*/  ``,
/*10*/ `    if not node.children[char]`,
/*11*/ `        node.children[char] = new Node(char)`,
/*12*/ ``,
/*13*/ `    insert(node.children[char], word, depth+1)`,
/*14*/ `    `,
/*15*/ `    return`
];

const PSEUDO_CODE_SEARCH = [
/*0*/  `search(node, word, depth):`,
/*1*/  `    if node == null`,
/*2*/  `        return false`,
/*3*/  ``,
/*4*/  `    if depth == len(word)`,
/*5*/  `        return node.isEnd`,
/*6*/  ``,
/*7*/  `    char = word[depth]`,
/*8*/  ``,
/*9*/  `    if not node.children[char]`,
/*10*/ `        return false`,
/*11*/ ``,
/*12*/ `    return search(node.children[char], word, depth+1)`
];

export default function PseudoCode({ activeLine, mode = 'delete' }) {
  let codeSnippet = PSEUDO_CODE_DELETE;
  if (mode === 'insert') codeSnippet = PSEUDO_CODE_INSERT;
  if (mode === 'search') codeSnippet = PSEUDO_CODE_SEARCH;

  return (
    <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}>
      <div style={{ padding: '16px', borderBottom: '1px solid var(--border-glass)' }}>
        <h3 style={{ margin: 0, textTransform: 'capitalize' }}>{mode} Pseudocode</h3>
      </div>
      
      <div style={{ padding: '16px', overflowY: 'auto', flex: 1, backgroundColor: 'rgba(0,0,0,0.3)', fontFamily: 'var(--font-mono)' }}>
        <pre style={{ margin: 0, padding: 0 }}>
          {codeSnippet.map((line, idx) => {
            const isActive = activeLine === idx;
            return (
              <div 
                key={idx} 
                style={{
                  padding: '2px 8px',
                  borderRadius: '4px',
                  backgroundColor: isActive ? 'rgba(16, 185, 129, 0.2)' : 'transparent',
                  color: isActive ? 'var(--text-primary)' : 'var(--text-secondary)',
                  borderLeft: isActive ? '3px solid var(--color-traversal)' : '3px solid transparent',
                  transition: 'all 0.2s ease'
                }}
              >
                {line}
              </div>
            );
          })}
        </pre>
      </div>
    </div>
  );
}
