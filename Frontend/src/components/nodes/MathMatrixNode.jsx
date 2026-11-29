import React, { useState, useCallback } from 'react'
import { Handle, Position, useNodeId, useReactFlow } from '@xyflow/react'
import '../../styles/components/nodes/MathMatrixNode.css'

const buildHandleList = (count) => {
    const safeCount = Math.max(0, Number(count) || 0);
    const handles = [];
    for (let i = 1; i <= safeCount; i++) {
        handles.push(`x${i}`);
    }
    return handles;
};

function MathMatrixNode({ data }) {
    const nodeId = useNodeId();
    const { setNodes } = useReactFlow();
    const initialNumVariables = data?.numVariables ?? 3;
    const [numVariables, setNumVariables] = useState(initialNumVariables);
    const [expression, setExpression] = useState(data?.expression ?? '');
    const [listOfHandles, setListOfHandles] = useState(() => buildHandleList(initialNumVariables));

    const updateNodeData = useCallback((patch) => {
        if (!nodeId) return;

        setNodes((nodesSnapshot) => nodesSnapshot.map((node) => {
            if (node.id !== nodeId) return node;
            return {
                ...node,
                data: {
                    ...node.data,
                    ...patch,
                },
            };
        }));
    }, [nodeId, setNodes]);

    const changeNumOfExpressions = (e) => {
        const rawValue = e.target.value;
        const parsedCount = rawValue === '' ? 0 : Math.max(0, parseInt(rawValue, 10) || 0);
        setNumVariables(rawValue === '' ? '' : parsedCount);
        setListOfHandles(buildHandleList(parsedCount));
        updateNodeData({ numVariables: parsedCount });
    };

    const onExpressionChange = (e) => {
        const nextExpression = e.target.value;
        setExpression(nextExpression);
        updateNodeData({ expression: nextExpression });
    };
    
    return (
        <div>
            <div className="MathMatrixNodeNameTab">
                <h3>MathMatrix Node</h3>
            </div>
            <div className="MathMatrixNodeMainSection">
                {
                    listOfHandles.map(
                        (item, index) => {
                            return (
                                <React.Fragment key={item}>
                                    <p>{item}</p>
                                    <Handle className="Handle" id={index} position={Position.Left} type='target' />
                                </React.Fragment>
                            )
                        }
                    )
                }

                <p>Number of Variables</p>
                <input type="number" value={numVariables} onChange={changeNumOfExpressions} />
                <p>Expression</p>
                <input type="text" value={expression} onChange={onExpressionChange} />

                <p>Output</p>
                <Handle className="Handle" type="source" position={Position.Right} />

                {data?.showChainReceptacle && (
                    <div
                        style={{
                            width: '175px',
                            height: '30px',
                            position: 'absolute',
                            left: '50%',
                            bottom: 0,
                            transform: 'translateX(-50%)',
                            backgroundColor: 'transparent',
                            borderRadius: '5px 5px 0 0',
                            overflow: 'hidden',
                        }}
                    >
                        <div
                            style={{
                                position: 'absolute',
                                inset: 0,
                                backgroundColor: '#317453',
                                clipPath: 'path("M 0 30 L 5 5 A 5 5 0 0 1 10 0 H 165 A 5 5 0 0 1 170 5 L 175 30 Z")',
                                WebkitClipPath: 'path("M 0 30 L 5 5 A 5 5 0 0 1 10 0 H 165 A 5 5 0 0 1 170 5 L 175 30 Z")',
                            }}
                        />
                    </div>
                )}
            </div>
        </div>
    )
}

export default MathMatrixNode
