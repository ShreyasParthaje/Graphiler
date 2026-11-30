import { useCallback } from 'react'
import { ReactFlow, Panel, Background, applyNodeChanges, applyEdgeChanges, addEdge, Controls } from '@xyflow/react'
import '@xyflow/react/dist/style.css';
import '../styles/pages/ModelSchemaPage.css'
import '../styles/pages/TrainingSchemaPage.css'

import { usePersistedSchema } from '../hooks/usePersistedSchema'

import TabBar from '../components/TabBar'
import ToolBar from '../components/ToolBar'

import DatasetNode from '../components/nodes/DatasetNode.jsx'
import NumExNode from '../components/nodes/NumExNode.jsx'
import DataNumNode from '../components/nodes/DataNumNode.jsx'
import DataMatrixNode from '../components/nodes/DataMatrixNode.jsx'
import MathNumNode from '../components/nodes/MathNumNode.jsx'
import MathMatrixNode from '../components/nodes/MathMatrixNode.jsx'
import IfNode from '../components/nodes/IfNode.jsx'
import ElseNode from '../components/nodes/ElseNode.jsx'

const nodeTypes = {
  datasetNode: DatasetNode,
  numExNode: NumExNode,
  dataNumNode: DataNumNode,
  dataMatrixNode: DataMatrixNode,
  mathNumNode: MathNumNode,
  mathMatrixNode: MathMatrixNode,
  ifNode: IfNode,
  elseNode: ElseNode,
};

const START_ID = 1000;
const TRAINING_SCHEMA_STORAGE_KEY = 'trainingSchema';

function TrainingSchemaPage({ pageIndex, setPageIndex }) {
  const { nodes, setNodes, edges, setEdges, nextId, setNextId } = usePersistedSchema(
    TRAINING_SCHEMA_STORAGE_KEY,
    START_ID
  );

  const onNodesChange = useCallback(
    (changes) => setNodes((nodesSnapshot) => applyNodeChanges(changes, nodesSnapshot)),
    []
  );

  const onEdgesChange = useCallback(
    (changes) => setEdges((edgesSnapshot) => applyEdgeChanges(changes, edgesSnapshot)),
    []
  );

  const onConnect = useCallback(
    (changes) => setEdges((edgesSnapshot) => addEdge(changes, edgesSnapshot)),
    []
  );

  return (
    <div className='SchemaSection'>
      <ReactFlow
        style={{ width: '100%', height: '100%' }}
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
      >
        <Panel position='top-center'>
          <TabBar pageIndex={pageIndex} setPageIndex={setPageIndex} />
        </Panel>
        <Panel position='bottom-center'>
          <ToolBar nextId={nextId} setNextId={setNextId} setNodes={setNodes} setEdges={setEdges} />
        </Panel>
        <Background color='white' bgColor='#2B2E37' />
        <Controls />
      </ReactFlow>
    </div>
  )
}

export default TrainingSchemaPage
