import { useState, useEffect } from 'react';

function loadSchemaFromStorage(storageKey, startId) {
  try {
    const raw = sessionStorage.getItem(storageKey);
    if (!raw) {
      return { nodes: [], edges: [], nextId: startId };
    }

    const parsed = JSON.parse(raw);
    const nodes = Array.isArray(parsed?.nodes) ? parsed.nodes : [];
    const edges = Array.isArray(parsed?.edges) ? parsed.edges : [];
    const maxNodeId = nodes.reduce((maxId, node) => {
      const numericId = Number(node?.id);
      return Number.isFinite(numericId) ? Math.max(maxId, numericId + 1) : maxId;
    }, startId);

    return { nodes, edges, nextId: maxNodeId };
  } catch {
    return { nodes: [], edges: [], nextId: startId };
  }
}

export function usePersistedSchema(storageKey, startId) {
  const [initialState] = useState(() => loadSchemaFromStorage(storageKey, startId));
  const [nodes, setNodes] = useState(initialState.nodes);
  const [edges, setEdges] = useState(initialState.edges);
  const [nextId, setNextId] = useState(initialState.nextId);

  useEffect(() => {
    try {
      sessionStorage.setItem(storageKey, JSON.stringify({ nodes, edges }));
    } catch {
      // Ignore storage quota or serialization errors
    }
  }, [storageKey, nodes, edges]);

  return { nodes, setNodes, edges, setEdges, nextId, setNextId };
}
