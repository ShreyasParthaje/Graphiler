import { useState, useEffect } from 'react';

export const MODEL_SCHEMA_STORAGE_KEY = 'modelSchema';
export const TRAINING_SCHEMA_STORAGE_KEY = 'trainingSchema';
export const MODEL_SUBFLOW_ID = 'model-schema-subflow';
export const MODEL_PREFIX = 'model-';

const DEFAULT_NODE_WIDTH = 267;
const DEFAULT_NODE_HEIGHT = 220;
const SUBFLOW_PADDING = 40;

export function isSubflowElementId(id) {
  const strId = String(id ?? '');
  return strId === MODEL_SUBFLOW_ID || strId.startsWith(MODEL_PREFIX);
}

function readStoredGraph(storageKey) {
  try {
    const raw = sessionStorage.getItem(storageKey);
    if (!raw) return { nodes: [], edges: [] };
    const parsed = JSON.parse(raw);
    return {
      nodes: Array.isArray(parsed?.nodes) ? parsed.nodes : [],
      edges: Array.isArray(parsed?.edges) ? parsed.edges : [],
    };
  } catch {
    return { nodes: [], edges: [] };
  }
}

function getMaxNextId(nodes, startId) {
  return nodes.reduce((maxId, node) => {
    const numericId = Number(node?.id);
    return Number.isFinite(numericId) ? Math.max(maxId, numericId + 1) : maxId;
  }, startId);
}

function loadSchemaFromStorage(storageKey, startId) {
  const { nodes, edges } = readStoredGraph(storageKey);
  return { nodes, edges, nextId: getMaxNextId(nodes, startId) };
}

function getAbsolutePosition(node, nodeMap) {
  let x = node?.position?.x ?? 0;
  let y = node?.position?.y ?? 0;
  let parentId = node?.parentId;
  const seen = new Set();

  while (parentId && !seen.has(parentId)) {
    seen.add(parentId);
    const parent = nodeMap.get(parentId);
    if (!parent) break;
    x += parent.position?.x ?? 0;
    y += parent.position?.y ?? 0;
    parentId = parent.parentId;
  }

  return { x, y };
}

function buildModelSubflow(modelNodes, modelEdges) {
  const nodeMap = new Map(modelNodes.map((node) => [node.id, node]));

  let minX = Number.POSITIVE_INFINITY;
  let minY = Number.POSITIVE_INFINITY;
  let maxX = Number.NEGATIVE_INFINITY;
  let maxY = Number.NEGATIVE_INFINITY;

  for (const node of modelNodes) {
    const absPos = getAbsolutePosition(node, nodeMap);
    const width = node?.measured?.width ?? node?.width ?? DEFAULT_NODE_WIDTH;
    const height = node?.measured?.height ?? node?.height ?? DEFAULT_NODE_HEIGHT;
    minX = Math.min(minX, absPos.x);
    minY = Math.min(minY, absPos.y);
    maxX = Math.max(maxX, absPos.x + width);
    maxY = Math.max(maxY, absPos.y + height);
  }

  const hasModelNodes = modelNodes.length > 0 && Number.isFinite(minX);
  const groupX = hasModelNodes ? minX - SUBFLOW_PADDING : 100;
  const groupY = hasModelNodes ? minY - SUBFLOW_PADDING : 100;
  const groupWidth = hasModelNodes ? Math.max(300, maxX - minX + SUBFLOW_PADDING * 2) : 400;
  const groupHeight = hasModelNodes ? Math.max(200, maxY - minY + SUBFLOW_PADDING * 2) : 250;

  const groupNode = {
    id: MODEL_SUBFLOW_ID,
    type: 'group',
    position: { x: groupX, y: groupY },
    style: { width: groupWidth, height: groupHeight },
    draggable: false,
    deletable: false,
    connectable: false,
    selectable: false,
  };

  const subflowNodes = modelNodes.map((node) => {
    const hasModelParent = Boolean(node.parentId && nodeMap.has(node.parentId));
    return {
      ...node,
      id: `${MODEL_PREFIX}${node.id}`,
      parentId: hasModelParent ? `${MODEL_PREFIX}${node.parentId}` : MODEL_SUBFLOW_ID,
      position: hasModelParent
        ? { x: node.position.x, y: node.position.y }
        : { x: node.position.x - groupX, y: node.position.y - groupY },
      draggable: false,
      deletable: false,
      connectable: true,
    };
  });

  const subflowEdges = modelEdges.map((edge) => ({
    ...edge,
    id: `${MODEL_PREFIX}${edge.id}`,
    source: `${MODEL_PREFIX}${edge.source}`,
    target: `${MODEL_PREFIX}${edge.target}`,
    deletable: false,
    reconnectable: false,
  }));

  return { groupNode, subflowNodes, subflowEdges };
}

function loadTrainingSchemaFromStorage(startId) {
  const { nodes: modelNodes, edges: modelEdges } = readStoredGraph(MODEL_SCHEMA_STORAGE_KEY);
  const { nodes: savedTrainingNodes, edges: savedTrainingEdges } = readStoredGraph(TRAINING_SCHEMA_STORAGE_KEY);

  const { groupNode, subflowNodes, subflowEdges } = buildModelSubflow(modelNodes, modelEdges);
  const outsideNodes = savedTrainingNodes.filter((node) => !isSubflowElementId(node?.id));

  const combinedNodes = [groupNode, ...subflowNodes, ...outsideNodes];
  const validNodeIds = new Set(combinedNodes.map((node) => node.id));

  const outsideEdges = savedTrainingEdges.filter(
    (edge) =>
      !isSubflowElementId(edge?.id) &&
      validNodeIds.has(edge?.source) &&
      validNodeIds.has(edge?.target)
  );

  return {
    nodes: combinedNodes,
    edges: [...subflowEdges, ...outsideEdges],
    nextId: getMaxNextId(outsideNodes, startId),
  };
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

export function useTrainingSchemaWithModelSubflow(startId) {
  const [initialState] = useState(() => loadTrainingSchemaFromStorage(startId));
  const [nodes, setNodes] = useState(initialState.nodes);
  const [edges, setEdges] = useState(initialState.edges);
  const [nextId, setNextId] = useState(initialState.nextId);

  useEffect(() => {
    try {
      sessionStorage.setItem(TRAINING_SCHEMA_STORAGE_KEY, JSON.stringify({ nodes, edges }));
    } catch {
      // Ignore storage quota or serialization errors
    }
  }, [nodes, edges]);

  return { nodes, setNodes, edges, setEdges, nextId, setNextId };
}
