import { useCallback } from 'react'
import { ReactFlow, Panel, Background, applyNodeChanges, applyEdgeChanges, addEdge, Controls } from '@xyflow/react'
import '@xyflow/react/dist/style.css';
import '../styles/pages/ModelSchemaPage.css'
import '../styles/pages/TrainingSchemaPage.css'

import { useTrainingSchemaWithModelSubflow, isSubflowElementId } from '../hooks/usePersistedSchema'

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

function TrainingSchemaPage({ pageIndex, setPageIndex }) {
  const { nodes, setNodes, edges, setEdges, nextId, setNextId } = useTrainingSchemaWithModelSubflow(START_ID);

  const onNodesChange = useCallback(
    (changes) => {
      const allowedChanges = changes.filter(
        (change) => !(isSubflowElementId(change.id) && (change.type === 'remove' || change.type === 'position'))
      );
      if (allowedChanges.length === 0) return;
      setNodes((nodesSnapshot) => applyNodeChanges(allowedChanges, nodesSnapshot));
    },
    [setNodes]
  );

  const onEdgesChange = useCallback(
    (changes) => {
      const allowedChanges = changes.filter(
        (change) => !(isSubflowElementId(change.id) && change.type === 'remove')
      );
      if (allowedChanges.length === 0) return;
      setEdges((edgesSnapshot) => applyEdgeChanges(allowedChanges, edgesSnapshot));
    },
    [setEdges]
  );

  const isValidConnection = useCallback(
    (connection) => !(isSubflowElementId(connection.source) && isSubflowElementId(connection.target)),
    []
  );

  const onConnect = useCallback(
    (connection) => {
      if (isSubflowElementId(connection.source) && isSubflowElementId(connection.target)) return;
      setEdges((edgesSnapshot) => addEdge(connection, edgesSnapshot));
    },
    [setEdges]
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
        isValidConnection={isValidConnection}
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
