/**
 * Trie Node Definition
 */
export class TrieNode {
  constructor(char = '') {
    this.char = char;
    this.id = Math.random().toString(36).substr(2, 9);
    this.children = {}; // char -> TrieNode
    this.isEnd = false;
  }
}

/**
 * Deep copy a Trie to capture its state at a given moment.
 * Returns a flat node map and tree hierarchy.
 */
export function cloneTrieState(root, nodeStates = {}) {
  const nodes = {};
  
  function traverse(node, parentId = null) {
    const copy = {
      id: node.id,
      char: node.char,
      isEnd: node.isEnd,
      childrenIds: Object.values(node.children).map(c => c.id),
      parentId: parentId,
      state: nodeStates[node.id] || 'inactive', // 'traversal', 'recursion', 'deleting', 'backtracking', 'inactive'
    };
    nodes[node.id] = copy;
    for (const childChar in node.children) {
      traverse(node.children[childChar], node.id);
    }
  }
  
  traverse(root);
  return nodes;
}

/**
 * Build a Trie and insert words.
 */
export function buildTrie(words) {
  const root = new TrieNode('ROOT');
  for (const word of words) {
    let curr = root;
    for (const char of word) {
      if (!curr.children[char]) {
        curr.children[char] = new TrieNode(char);
      }
      curr = curr.children[char];
    }
    curr.isEnd = true;
  }
  return root;
}

/**
 * Generates the sequence of frames for deleting a word.
 * This runs the DFS deletion fully and records the state at every interesting step.
 */
export function generateDeletionFrames(root, wordToDelete) {
  const frames = [];
  const callStack = [];
  let nodeStates = {};

  // Helper to deep copy nodes and push a frame
  function pushFrame(activeLine, nodeMessage, currentCallIndex = -1) {
    frames.push({
      nodes: cloneTrieState(root, nodeStates),
      callStack: callStack.map((call, idx) => ({ ...call, isActive: idx === currentCallIndex })),
      activeLine,
      message: nodeMessage
    });
  }

  // Set all to inactive initially
  const allNodesInit = cloneTrieState(root);
  for(let id in allNodesInit) nodeStates[id] = 'inactive';
  pushFrame(0, `Starting deletion of "${wordToDelete}"`);

  // The recursive deletion function
  function remove(node, word, depth) {
    // 1. Add to call stack
    const callEntry = { nodeChar: node.char, word, depth, id: Math.random().toString() };
    callStack.push(callEntry);
    const stackIdx = callStack.length - 1;

    // Base Case 1: node is null (impossible here due to our tree structure checking beforehand, 
    // but represented in pseudo-code)
    nodeStates[node.id] = 'recursion';
    pushFrame(1, `remove(${node.char}, "${word}", ${depth})`, stackIdx);

    // Base Case 2: depth == word.length
    pushFrame(4, `Checking if depth (${depth}) == len(word) (${word.length})`, stackIdx);
    
    if (depth === word.length) {
      if (node.isEnd) {
        node.isEnd = false; // Unmark
        nodeStates[node.id] = 'deleting';
        pushFrame(5, `Unmarked isEnd for node ${node.char}`, stackIdx);
        
        const hasNoChildren = Object.keys(node.children).length === 0;
        pushFrame(6, `Returning: node has ${hasNoChildren ? 'no' : 'some'} children`, stackIdx);
        callStack.pop();
        return hasNoChildren;
      } else {
        pushFrame(6, `Word not found in Trie!`, stackIdx);
        callStack.pop();
        return false;
      }
    }

    const char = word[depth];
    pushFrame(8, `char = '${char}'`, stackIdx);

    const childNode = node.children[char];
    
    if (!childNode) {
      pushFrame(10, `No child '${char}'. Word not in Trie.`, stackIdx);
      nodeStates[node.id] = 'backtracking';
      callStack.pop();
      return false;
    }

    // Traverse recursively
    nodeStates[childNode.id] = 'traversal';
    pushFrame(10, `Calling remove on child '${char}'`, stackIdx);

    const shouldDeleteChild = remove(childNode, word, depth + 1);

    // Back from recursion
    nodeStates[node.id] = 'backtracking';
    pushFrame(10, `Returned from remove(${char}) => ${shouldDeleteChild}`, stackIdx);

    if (shouldDeleteChild) {
      pushFrame(11, `Removing link to node '${char}'`, stackIdx);
      delete node.children[char]; // Actually remove node
      nodeStates[childNode.id] = 'inactive'; // visually gone
      pushFrame(11, `Node '${char}' deleted from Trie`, stackIdx);

      const hasNoChildren = Object.keys(node.children).length === 0;
      pushFrame(13, `Checking if node '${node.char}' can be deleted`, stackIdx);
      
      if (hasNoChildren && !node.isEnd) {
        nodeStates[node.id] = 'deleting';
        pushFrame(14, `Node '${node.char}' is safe to delete. Returning true.`, stackIdx);
        callStack.pop();
        return true;
      }
    }

    pushFrame(16, `Node '${node.char}' has other branches or isEnd. Returning false.`, stackIdx);
    nodeStates[node.id] = 'inactive';
    callStack.pop();
    return false;
  }

  // Ensure root is never deleted
  root.isEnd = false; 
  remove(root, wordToDelete, 0);

  // Final frame
  for(let id in nodeStates) nodeStates[id] = 'inactive';
  pushFrame(0, `Deletion simulation complete`);

  return frames;
}

/**
 * Generates frames for searching a word.
 * Does not mutate the Trie.
 */
export function generateSearchFrames(root, word) {
  const frames = [];
  const callStack = [];
  let nodeStates = {};

  function pushFrame(activeLine, nodeMessage, currentCallIndex = -1) {
    frames.push({
      nodes: cloneTrieState(root, nodeStates),
      callStack: callStack.map((call, idx) => ({ ...call, isActive: idx === currentCallIndex })),
      activeLine,
      message: nodeMessage
    });
  }

  const allNodesInit = cloneTrieState(root);
  for(let id in allNodesInit) nodeStates[id] = 'inactive';
  pushFrame(0, `Starting search for "${word}"`);

  function search(node, word, depth) {
    const callEntry = { nodeChar: node.char, word, depth, id: Math.random().toString() };
    callStack.push(callEntry);
    const stackIdx = callStack.length - 1;

    nodeStates[node.id] = 'recursion';
    pushFrame(1, `search(${node.char}, "${word}", ${depth})`, stackIdx);

    pushFrame(3, `Checking if depth (${depth}) == len(word) (${word.length})`, stackIdx);
    
    if (depth === word.length) {
      if (node.isEnd) {
        nodeStates[node.id] = 'traversal'; // Green for found
        pushFrame(5, `Word found! node.isEnd is true. Returning true.`, stackIdx);
        callStack.pop();
        return true;
      } else {
        nodeStates[node.id] = 'deleting'; // Red for not found
        pushFrame(7, `Prefix found, but isEnd is false. Returning false.`, stackIdx);
        callStack.pop();
        return false;
      }
    }

    const char = word[depth];
    pushFrame(9, `char = '${char}'`, stackIdx);

    const childNode = node.children[char];
    
    if (!childNode) {
      pushFrame(11, `No child '${char}'. Returning false.`, stackIdx);
      nodeStates[node.id] = 'deleting';
      callStack.pop();
      return false;
    }

    nodeStates[childNode.id] = 'traversal';
    pushFrame(12, `Traversing to child '${char}'`, stackIdx);

    const found = search(childNode, word, depth + 1);

    nodeStates[node.id] = 'backtracking';
    pushFrame(13, `Returned from search(${char}) => ${found}`, stackIdx);

    callStack.pop();
    return found;
  }

  search(root, word, 0);

  for(let id in nodeStates) nodeStates[id] = 'inactive';
  pushFrame(0, `Search simulation complete`);

  return frames;
}

/**
 * Generates frames for inserting a word.
 * Mutates the root Trie during the simulation.
 */
export function generateInsertFrames(root, word) {
  const frames = [];
  const callStack = [];
  let nodeStates = {};

  function pushFrame(activeLine, nodeMessage, currentCallIndex = -1) {
    frames.push({
      nodes: cloneTrieState(root, nodeStates),
      callStack: callStack.map((call, idx) => ({ ...call, isActive: idx === currentCallIndex })),
      activeLine,
      message: nodeMessage
    });
  }

  const allNodesInit = cloneTrieState(root);
  for(let id in allNodesInit) nodeStates[id] = 'inactive';
  pushFrame(0, `Starting insertion of "${word}"`);

  function insert(node, word, depth) {
    const callEntry = { nodeChar: node.char, word, depth, id: Math.random().toString() };
    callStack.push(callEntry);
    const stackIdx = callStack.length - 1;

    nodeStates[node.id] = 'recursion';
    pushFrame(1, `insert(${node.char}, "${word}", ${depth})`, stackIdx);

    pushFrame(3, `Checking if depth (${depth}) == len(word) (${word.length})`, stackIdx);
    
    if (depth === word.length) {
      node.isEnd = true;
      nodeStates[node.id] = 'traversal'; // Green
      pushFrame(4, `Reached end of word. Marked isEnd = true. returning.`, stackIdx);
      callStack.pop();
      return;
    }

    const char = word[depth];
    pushFrame(6, `char = '${char}'`, stackIdx);

    if (!node.children[char]) {
      node.children[char] = new TrieNode(char);
      nodeStates[node.children[char].id] = 'backtracking'; // Highlight new node
      pushFrame(8, `Created new child node '${char}'`, stackIdx);
    } else {
      pushFrame(10, `Child node '${char}' already exists`, stackIdx);
    }

    const childNode = node.children[char];
    nodeStates[childNode.id] = 'traversal';
    pushFrame(11, `Traversing to child '${char}'`, stackIdx);

    insert(childNode, word, depth + 1);

    nodeStates[node.id] = 'backtracking';
    pushFrame(12, `Returned from insert(${char})`, stackIdx);

    callStack.pop();
  }

  insert(root, word, 0);

  for(let id in nodeStates) nodeStates[id] = 'inactive';
  pushFrame(0, `Insertion simulation complete`);

  return frames;
}
