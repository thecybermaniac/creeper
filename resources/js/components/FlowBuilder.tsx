import {
    Background,
    BackgroundVariant,
    Connection,
    ConnectionLineType,
    Controls,
    Edge,
    Handle,
    MiniMap,
    Node,
    NodeTypes,
    Position,
    ReactFlow,
    ReactFlowInstance,
    addEdge,
    useEdgesState,
    useNodesState,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import React, { useCallback, useRef, useState } from 'react';

// Define types for our nodes and data
type FlowNodeData = {
    label: string;
    content?: string;
    condition?: string;
    apiEndpoint?: string;
};

type FlowNode = Node<FlowNodeData>;
type FlowEdge = Edge;

// MessageNode Component with handles on all sides
const MessageNode = ({ data, id }: { data: FlowNodeData; id: string }) => {
    return (
        <div
            style={{
                padding: '10px',
                borderRadius: '5px',
                background: '#fff',
                border: '1px solid #ddd',
                minWidth: '150px',
                boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                position: 'relative',
            }}
        >
            {/* Top Handle */}
            <Handle type="target" position={Position.Top} id={`${id}-top`} style={{ background: '#555', top: '-5px' }} isConnectable={true} />

            {/* Right Handle */}
            <Handle type="source" position={Position.Right} id={`${id}-right`} style={{ background: '#555', right: '-5px' }} isConnectable={true} />

            {/* Bottom Handle */}
            <Handle
                type="source"
                position={Position.Bottom}
                id={`${id}-bottom`}
                style={{ background: '#555', bottom: '-5px' }}
                isConnectable={true}
            />

            {/* Left Handle */}
            <Handle type="target" position={Position.Left} id={`${id}-left`} style={{ background: '#555', left: '-5px' }} isConnectable={true} />

            <div
                style={{
                    display: 'flex',
                    alignItems: 'center',
                    marginBottom: '8px',
                    paddingBottom: '8px',
                    borderBottom: '1px solid #eee',
                }}
            >
                <div
                    style={{
                        width: '12px',
                        height: '12px',
                        borderRadius: '50%',
                        backgroundColor: '#3b82f6',
                        marginRight: '8px',
                    }}
                ></div>
                <strong style={{ fontSize: '12px', color: '#3b82f6' }}>Message</strong>
            </div>
            <div style={{ fontSize: '12px' }}>{data.content || 'New message node'}</div>
        </div>
    );
};

// ConditionNode Component with handles on all sides
const ConditionNode = ({ data, id }: { data: FlowNodeData; id: string }) => {
    return (
        <div
            style={{
                padding: '10px',
                borderRadius: '5px',
                background: '#fff',
                border: '1px solid #ddd',
                minWidth: '150px',
                boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                position: 'relative',
            }}
        >
            {/* Top Handle */}
            <Handle type="target" position={Position.Top} id={`${id}-top`} style={{ background: '#555', top: '-5px' }} isConnectable={true} />

            {/* Right Handle */}
            <Handle type="source" position={Position.Right} id={`${id}-right`} style={{ background: '#555', right: '-5px' }} isConnectable={true} />

            {/* Bottom Handle */}
            <Handle
                type="source"
                position={Position.Bottom}
                id={`${id}-bottom`}
                style={{ background: '#555', bottom: '-5px' }}
                isConnectable={true}
            />

            {/* Left Handle */}
            <Handle type="target" position={Position.Left} id={`${id}-left`} style={{ background: '#555', left: '-5px' }} isConnectable={true} />

            <div
                style={{
                    display: 'flex',
                    alignItems: 'center',
                    marginBottom: '8px',
                    paddingBottom: '8px',
                    borderBottom: '1px solid #eee',
                }}
            >
                <div
                    style={{
                        width: '12px',
                        height: '12px',
                        borderRadius: '50%',
                        backgroundColor: '#ef4444',
                        marginRight: '8px',
                    }}
                ></div>
                <strong style={{ fontSize: '12px', color: '#ef4444' }}>Condition</strong>
            </div>
            <div style={{ fontSize: '12px' }}>{data.condition || 'Condition not set'}</div>
        </div>
    );
};

// ApiCallNode Component with handles on all sides
const ApiCallNode = ({ data, id }: { data: FlowNodeData; id: string }) => {
    return (
        <div
            style={{
                padding: '10px',
                borderRadius: '5px',
                background: '#fff',
                border: '1px solid #ddd',
                minWidth: '150px',
                boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                position: 'relative',
            }}
        >
            {/* Top Handle */}
            <Handle type="target" position={Position.Top} id={`${id}-top`} style={{ background: '#555', top: '-5px' }} isConnectable={true} />

            {/* Right Handle */}
            <Handle type="source" position={Position.Right} id={`${id}-right`} style={{ background: '#555', right: '-5px' }} isConnectable={true} />

            {/* Bottom Handle */}
            <Handle
                type="source"
                position={Position.Bottom}
                id={`${id}-bottom`}
                style={{ background: '#555', bottom: '-5px' }}
                isConnectable={true}
            />

            {/* Left Handle */}
            <Handle type="target" position={Position.Left} id={`${id}-left`} style={{ background: '#555', left: '-5px' }} isConnectable={true} />

            <div
                style={{
                    display: 'flex',
                    alignItems: 'center',
                    marginBottom: '8px',
                    paddingBottom: '8px',
                    borderBottom: '1px solid #eee',
                }}
            >
                <div
                    style={{
                        width: '12px',
                        height: '12px',
                        borderRadius: '50%',
                        backgroundColor: '#10b981',
                        marginRight: '8px',
                    }}
                ></div>
                <strong style={{ fontSize: '12px', color: '#10b981' }}>API Call</strong>
            </div>
            <div style={{ fontSize: '12px' }}>{data.apiEndpoint || 'API endpoint not set'}</div>
        </div>
    );
};

// Define node types
const nodeTypes: NodeTypes = {
    message: ({ data, id }) => <MessageNode data={data} id={id!} />,
    condition: ({ data, id }) => <ConditionNode data={data} id={id!} />,
    apiCall: ({ data, id }) => <ApiCallNode data={data} id={id!} />,
};

// Sidebar Component with Undo button
const Sidebar = ({
    onSave,
    onUndo,
    canUndo,
    onRedo,
    canRedo,
}: {
    onSave: () => void;
    onUndo: () => void;
    canUndo: boolean;
    onRedo: () => void;
    canRedo: boolean;
}) => {
    const onDragStart = (event: React.DragEvent<HTMLDivElement>, nodeType: string) => {
        event.dataTransfer.setData('application/reactflow', nodeType);
        event.dataTransfer.effectAllowed = 'move';
    };

    return (
        <div
            style={{
                position: 'absolute',
                left: '10px',
                top: '10px',
                background: '#fff',
                padding: '15px',
                borderRadius: '5px',
                boxShadow: '0 0 10px rgba(0,0,0,0.1)',
                zIndex: 5,
                width: '200px',
            }}
        >
            <div
                style={{
                    marginBottom: '15px',
                    color: '#555',
                    fontSize: '14px',
                    fontWeight: '500',
                }}
            >
                Drag nodes to build your flow
            </div>
            <div
                style={{
                    padding: '8px 12px',
                    border: '1px solid #ddd',
                    marginBottom: '10px',
                    cursor: 'grab',
                    borderRadius: '4px',
                    background: '#f7f7f7',
                    fontSize: '14px',
                }}
                onDragStart={(e) => onDragStart(e, 'message')}
                draggable
            >
                💬 Message
            </div>
            <div
                style={{
                    padding: '8px 12px',
                    border: '1px solid ',
                    marginBottom: '10px',
                    cursor: 'grab',
                    borderRadius: '4px',
                    background: '#f7f7f7',
                    fontSize: '14px',
                }}
                onDragStart={(e) => onDragStart(e, 'condition')}
                draggable
            >
                ⚖️ Condition
            </div>
            <div
                style={{
                    padding: '8px 12px',
                    border: '1px solid #ddd',
                    marginBottom: '20px',
                    cursor: 'grab',
                    borderRadius: '4px',
                    background: '#f7f7f7',
                    fontSize: '14px',
                }}
                onDragStart={(e) => onDragStart(e, 'apiCall')}
                draggable
            >
                🔌 API Call
            </div>

            <div style={{ display: 'flex', gap: '10px', marginBottom: '15px', flexDirection: 'column' }}>
                <button
                    onClick={onUndo}
                    disabled={!canUndo}
                    style={{
                        padding: '8px 16px',
                        background: canUndo ? '#f59e0b' : '#d1d5db',
                        color: 'white',
                        border: 'none',
                        borderRadius: '4px',
                        cursor: canUndo ? 'pointer' : 'not-allowed',
                        width: '100%',
                        fontSize: '14px',
                    }}
                >
                    ↶ Undo
                </button>
                <button
                    onClick={onRedo}
                    disabled={!canRedo}
                    style={{
                        padding: '8px 16px',
                        background: canRedo ? '#3b82f6' : '#d1d5db',
                        color: 'white',
                        border: 'none',
                        borderRadius: '4px',
                        cursor: canRedo ? 'pointer' : 'not-allowed',
                        width: '100%',
                        fontSize: '14px',
                    }}
                >
                    ↷ Redo
                </button>
            </div>

            <button
                onClick={onSave}
                style={{
                    padding: '8px 16px',
                    background: '#4CAF50',
                    color: 'white',
                    border: 'none',
                    borderRadius: '4px',
                    cursor: 'pointer',
                    width: '100%',
                    fontSize: '14px',
                }}
            >
                Save Flow
            </button>
        </div>
    );
};

// Main FlowBuilder Component
const FlowBuilder = () => {
    const [nodes, setNodes, onNodesChange] = useNodesState<Node>([]);
    const [edges, setEdges, onEdgesChange] = useEdgesState<FlowEdge>([]);
    const [reactFlowInstance, setReactFlowInstance] = useState<ReactFlowInstance | null>(null);

    // Track connection history for undo/redo functionality
    const history = useRef<Edge[][]>([]);
    const historyIndex = useRef(-1);

    const onConnect = useCallback(
        (params: Connection) => {
            setEdges((eds) => {
                const newEdges = addEdge({ ...params, type: 'smoothstep' }, eds);

                // Add to history
                if (historyIndex.current < history.current.length - 1) {
                    // If we've undone some actions, remove the future history
                    history.current = history.current.slice(0, historyIndex.current + 1);
                }

                history.current.push([...newEdges]);
                historyIndex.current = history.current.length - 1;

                return newEdges;
            });
        },
        [setEdges],
    );

    const undo = useCallback(() => {
        if (historyIndex.current > 0) {
            historyIndex.current--;
            setEdges(history.current[historyIndex.current]);
        }
    }, [setEdges]);

    const redo = useCallback(() => {
        if (historyIndex.current < history.current.length - 1) {
            historyIndex.current++;
            setEdges(history.current[historyIndex.current]);
        }
    }, [setEdges]);

    const onDragOver = useCallback((event: React.DragEvent<HTMLDivElement>) => {
        event.preventDefault();
        event.dataTransfer.dropEffect = 'move';
    }, []);

    const onDrop = useCallback(
        (event: React.DragEvent<HTMLDivElement>) => {
            event.preventDefault();

            const type = event.dataTransfer.getData('application/reactflow');
            if (!type || !reactFlowInstance) return;

            const position = reactFlowInstance.screenToFlowPosition({
                x: event.clientX,
                y: event.clientY,
            });

            const newNode: FlowNode = {
                id: `${Date.now()}`,
                type,
                position,
                data: { label: `${type} node` },
            };

            setNodes((nds) => nds.concat(newNode));
        },
        [reactFlowInstance, setNodes],
    );

    const saveFlow = useCallback(() => {
        if (reactFlowInstance) {
            const flow = reactFlowInstance.toObject();
            // In a real application, you would send this to your backend API
            console.log('Saving flow:', flow);
            alert('Flow saved! Check console for output.');
        }
    }, [reactFlowInstance]);

    // Initialize history with empty edges
    if (history.current.length === 0) {
        history.current.push([]);
        historyIndex.current = 0;
    }

    return (
        <div style={{ width: '100vw', height: '100vh', position: 'relative' }}>
            <ReactFlow
                nodes={nodes as Node<FlowNodeData>[]}
                edges={edges}
                onNodesChange={onNodesChange}
                onEdgesChange={onEdgesChange}
                onConnect={onConnect}
                onInit={setReactFlowInstance}
                onDrop={onDrop}
                onDragOver={onDragOver}
                nodeTypes={nodeTypes}
                connectionLineType={ConnectionLineType.SmoothStep}
                fitView
                selectNodesOnDrag={false}
                deleteKeyCode={null} // Disable delete key for edges
            >
                <Controls />
                <MiniMap
                    nodeColor={(n) => {
                        if (n.type === 'message') return '#3b82f6';
                        if (n.type === 'condition') return '#ef4444';
                        if (n.type === 'apiCall') return '#10b981';
                        return '#ff0';
                    }}
                    style={{ backgroundColor: '#f8f8f8' }}
                />
                <Background variant={BackgroundVariant.Dots} gap={12} size={1} />
            </ReactFlow>

            <Sidebar
                onSave={saveFlow}
                onUndo={undo}
                canUndo={historyIndex.current > 0}
                onRedo={redo}
                canRedo={historyIndex.current < history.current.length - 1}
            />

            {nodes.length === 0 && (
                <div
                    style={{
                        position: 'absolute',
                        top: '50%',
                        left: '50%',
                        transform: 'translate(-50%, -50%)',
                        background: 'rgba(255, 255, 255, 0.9)',
                        padding: '20px',
                        borderRadius: '8px',
                        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
                        textAlign: 'center',
                        zIndex: 10,
                    }}
                >
                    <h3 style={{ margin: '0 0 10px 0', color: '#333' }}>Welcome to Flow Builder</h3>
                    <p style={{ margin: '0', color: '#666' }}>Drag nodes from the sidebar to start building your flow</p>
                </div>
            )}
        </div>
    );
};

export default FlowBuilder;
