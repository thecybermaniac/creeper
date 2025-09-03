import ChatbotLayout from '@/components/ChatbotLayout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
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
import { GitBranch, MessageSquare, Redo, Save, Undo, Zap } from 'lucide-react';
import { useCallback, useRef, useState } from 'react';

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
const Sidebar = () => {
    const onDragStart = (event: React.DragEvent<HTMLDivElement>, nodeType: string) => {
        event.dataTransfer.setData('application/reactflow', nodeType);
        event.dataTransfer.effectAllowed = 'move';
    };

    return (
        <Card className="w-96 border-ring bg-background">
            <CardHeader>
                <CardTitle className="text-center text-lg">Drag nodes to build your flow</CardTitle>
            </CardHeader>
            <CardContent className="mt-4 space-y-4">
                <div className="flex flex-col gap-4">
                    <div onDragStart={(e) => onDragStart(e, 'message')} className="w-full">
                        <Button variant="outline" size="sm" className="flex h-12 w-full items-center gap-4" draggable>
                            <MessageSquare className="h-4 w-4 text-[#3b82f6]" />
                            <span className="text-sm font-semibold">Message</span>
                        </Button>
                    </div>
                    <div onDragStart={(e) => onDragStart(e, 'condition')} className="w-full">
                        <Button variant="outline" size="sm" className="flex h-12 w-full items-center gap-4" draggable>
                            <GitBranch className="h-4 w-4 text-[#ef4444]" />
                            <span className="text-sm font-semibold">Condition</span>
                        </Button>
                    </div>
                    <div onDragStart={(e) => onDragStart(e, 'apiCall')} className="w-full">
                        <Button variant="outline" size="sm" className="flex h-12 w-full items-center gap-4" draggable>
                            <Zap className="h-4 w-4 text-[#10b981]" />
                            <span className="text-sm font-semibold">API Call</span>
                        </Button>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
};

const BuilderPage = ({ botName, botStatus }: { botName: string; botStatus: string }) => {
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

    const canUndo = historyIndex.current > 0;
    const canRedo = historyIndex.current < history.current.length - 1;

    return (
        <ChatbotLayout botName={botName} botStatus={botStatus}>
            <div className="mb-8 flex items-center justify-between">
                <div>
                    <h1 className="mb-2 text-3xl font-bold text-foreground">Flow Builder</h1>
                    <p className="text-muted-foreground">Design your chatbot's conversation flow visually</p>
                </div>

                <div className="flex gap-3">
                    <Button variant="outline" onClick={undo} disabled={!canUndo}>
                        <Undo className="h-4 w-4" />
                        Undo
                    </Button>
                    <Button variant="outline" onClick={redo} disabled={!canRedo}>
                        <Redo className="h-4 w-4" />
                        Redo
                    </Button>
                    <Button onClick={saveFlow}>
                        <Save className="h-4 w-4" />
                        Save
                    </Button>
                </div>
            </div>

            <div className="flex h-[calc(100vh-250px)] gap-6">
                {/* Sidebar */}
                <Sidebar />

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
                    className="rounded-lg border-2 border-ring"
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

                {/* Canvas */}
                {nodes.length === 0 && (
                    <div className="absolute top-16 right-[26%] flex h-full items-center justify-center rounded-lg">
                        <div className="text-center">
                            <GitBranch className="mx-auto mb-4 h-16 w-16 text-muted-foreground" />
                            <h3 className="mb-2 text-xl font-medium text-foreground">Visual Flow Builder</h3>
                            <p className="mb-4 text-muted-foreground">Drag nodes from the sidebar to build your conversation flow</p>
                        </div>
                    </div>
                )}
            </div>
        </ChatbotLayout>
    );
};

export default BuilderPage;
