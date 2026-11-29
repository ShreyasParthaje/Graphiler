import { useState } from 'react'
import { Handle, Position, useNodeId, useReactFlow } from '@xyflow/react'
import '../../styles/components/nodes/DataMatrixNode.css'

function DataMatrixNode({ data }) {
    const nodeId = useNodeId();
    const { setNodes } = useReactFlow();
    const initialRows = Number(data?.dimensions?.i ?? 3) || 3;
    const initialCols = Number(data?.dimensions?.j ?? 3) || 3;
    const [m, setM] = useState(initialRows);
    const [n, setN] = useState(initialCols);
    const [matrixValue, setMatrixValue] = useState(() => {
        const existing = Array.isArray(data?.matrixValue) ? data.matrixValue : [];
        const normalized = [];

        for (let i = 0; i < initialRows; i++) {
            const sourceRow = Array.isArray(existing[i]) ? existing[i] : [];
            const row = [];
            for (let j = 0; j < initialCols; j++) {
                row.push(sourceRow[j] ?? '');
            }
            normalized.push(row);
        }

        return normalized;
    });

    const updateNodeData = (patch) => {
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
    };

    const buildMatrix = (rows, cols, source) => {
        const normalized = [];
        for (let i = 0; i < rows; i++) {
            const sourceRow = Array.isArray(source[i]) ? source[i] : [];
            const row = [];
            for (let j = 0; j < cols; j++) {
                row.push(sourceRow[j] ?? '');
            }
            normalized.push(row);
        }
        return normalized;
    };

    const updateDimensions = (rows, cols, sourceMatrix) => {
        const normalizedMatrix = buildMatrix(rows, cols, sourceMatrix);
        setMatrixValue(normalizedMatrix);
        updateNodeData({
            dimensions: { i: rows, j: cols },
            matrixValue: normalizedMatrix,
        });
    };

    const onRowsChange = (event) => {
        const nextRows = Math.max(1, Number(event.target.value) || 1);
        setM(nextRows);
        updateDimensions(nextRows, n, matrixValue);
    };

    const onColsChange = (event) => {
        const nextCols = Math.max(1, Number(event.target.value) || 1);
        setN(nextCols);
        updateDimensions(m, nextCols, matrixValue);
    };

    const onMatrixCellChange = (rowIndex, colIndex, value) => {
        const nextMatrix = matrixValue.map((row, i) => {
            if (i !== rowIndex) return row;
            return row.map((cell, j) => (j === colIndex ? value : cell));
        });

        setMatrixValue(nextMatrix);
        updateNodeData({ matrixValue: nextMatrix });
    };

    let inputs = [];
    for (let i = 0; i < m; i++) {
        const rows = [];

        for (let j = 0; j < n; j++) {
            rows.push(
                <input
                    key={`${i}-${j}`}
                    type="number"
                    value={matrixValue[i]?.[j] ?? ''}
                    onChange={(event) => onMatrixCellChange(i, j, event.target.value)}
                />
            );
        }

        inputs.push(
            <div key={i}>
                {rows}
            </div>
        );
    }

    return (
        <div>
            <div className="DataMatrixNodeNameTab">
                <h3>DataMatrix Node</h3>
            </div>
            <div className="DataMatrixNodeMainSection">
                <div className="DimensionSection">
                    <p>i:</p>
                    <input type="number" value={m} onChange={onRowsChange} />

                    <p>j:</p>
                    <input type="number" value={n} onChange={onColsChange} />
                </div>
                <div>
                    <p>Matrix</p>
                    <div>
                        {inputs}
                    </div>
                </div>
                <Handle type='target' className='handle' position={Position.left} />
                <Handle type='source' className='handle' position={Position.right} />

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
                                backgroundColor: '#396F33',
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

export default DataMatrixNode
