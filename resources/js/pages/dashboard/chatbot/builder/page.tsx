import ChatbotLayout from '@/components/ChatbotLayout';
import CustomButton from '@/components/CustomButton';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { router } from '@inertiajs/react';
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
import { GitBranch, MessageSquare, Play, Redo, Save, Undo, Zap } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';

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
            className='p-3 bg-black border-ring border-2 min-w-[150px] rounded-lg shadow-md relative'
        >

            {/* Right Handle */}
            <Handle type="source" position={Position.Right} id={`${id}-right`} style={{ background: '#555', right: '-5px' }} isConnectable={true} />


            {/* Left Handle */}
            <Handle type="target" position={Position.Left} id={`${id}-left`} style={{ background: '#555', left: '-5px' }} isConnectable={true} />

            <div
                className='flex justify-center items-center mb-2 pb-2 border-b border-ring gap-2'
            >
                <MessageSquare
                    className="h-3 w-3 text-[#3b82f6]"
                />
                <strong style={{ fontSize: '12px', color: '#3b82f6' }}>Message</strong>
            </div>
            <div className='text-[10px] text-center font-semibold text-muted max-w-[150px] line-clamp-1'>{data.content || 'New message node'}</div>
        </div>
    );
};

// ConditionNode Component with handles on all sides
const ConditionNode = ({ data, id }: { data: FlowNodeData; id: string }) => {
    return (
        <div
            className='p-3 bg-black border-ring border-2 min-w-[150px] rounded-lg shadow-md relative'
        >
            {/* Right Handle */}
            <Handle type="source" position={Position.Right} id={`${id}-right`} style={{ background: '#555', right: '-5px' }} isConnectable={true} />

            {/* Left Handle */}
            <Handle type="target" position={Position.Left} id={`${id}-left`} style={{ background: '#555', left: '-5px' }} isConnectable={true} />

            <div
                className='flex justify-center items-center mb-2 pb-2 border-b border-ring gap-2'
            >
                <GitBranch className='w-4 h-4 text-[#ef4444]' />
                <strong style={{ fontSize: '12px', color: '#ef4444' }}>Condition</strong>
            </div>
            <div className='text-[10px] text-center font-semibold text-muted max-w-[150px] line-clamp-1'>{data.condition || 'Condition not set'}</div>
        </div>
    );
};

// ApiCallNode Component with handles on all sides
const ApiCallNode = ({ data, id }: { data: FlowNodeData; id: string }) => {
    return (
        <div
            className='p-3 bg-black border-ring border-2 min-w-[150px] rounded-lg shadow-md relative'
        >

            {/* Right Handle */}
            <Handle type="source" position={Position.Right} id={`${id}-right`} style={{ background: '#555', right: '-5px' }} isConnectable={true} />


            {/* Left Handle */}
            <Handle type="target" position={Position.Left} id={`${id}-left`} style={{ background: '#555', left: '-5px' }} isConnectable={true} />

            <div
                className='flex justify-center items-center mb-2 pb-2 border-b border-ring gap-2'
            >
                <Zap className='w-4 h-4 text-[#10b981]' />
                <strong style={{ fontSize: '12px', color: '#10b981' }}>API Call</strong>
            </div>
            <div className='text-[10px] text-center font-semibold text-muted max-w-[150px] line-clamp-1'>{data.apiEndpoint || 'API endpoint not set'}</div>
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
    selectedNode,
    onUpdateNode,
    onClose,
}: {
    selectedNode: FlowNode | null;
    onUpdateNode: (nodeId: string, data: FlowNodeData) => void;
    onClose: () => void;
}) => {
    const onDragStart = (event: React.DragEvent<HTMLDivElement>, nodeType: string) => {
        event.dataTransfer.setData('application/reactflow', nodeType);
        event.dataTransfer.effectAllowed = 'move';
    };

    const [formData, setFormData] = useState<FlowNodeData>({ label: '' });

    useEffect(() => {
        if (selectedNode) {
            setFormData(selectedNode.data);
        }
    }, [selectedNode]);

    const handleChange = (field: keyof FlowNodeData, value: string) => {
        if (!selectedNode) return;

        const newData = { ...formData, [field]: value };
        setFormData(newData);
        onUpdateNode(selectedNode.id, newData);
    };

    if (selectedNode) {
        return (
            <Card className="w-[550px] border-ring bg-background">
                <CardHeader>
                    <CardTitle className="text-center text-lg text-muted capitalize">Edit {selectedNode.type} Node</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4 mt-4">
                    {selectedNode.type === 'message' && (
                        <div className="space-y-2">
                            <Label htmlFor="message-content" className='text-md font-medium !text-foreground'>Message Content</Label>
                            <Textarea
                                id="message-content"
                                value={formData.content || ''}
                                onChange={(e) => handleChange('content', e.target.value)}
                                placeholder="Enter message content"
                                className="h-64 w-[320px] px-4 py-4 text-base placeholder:text-base placeholder:font-medium placeholder:text-input-text"
                            />
                        </div>
                    )}

                    {selectedNode.type === 'condition' && (
                        <div className="space-y-2">
                            <Label htmlFor="condition" className='text-md font-medium !text-foreground'>Condition</Label>
                            <Input
                                id="condition"
                                type="text"
                                value={formData.condition || ''}
                                onChange={(e) => handleChange('condition', e.target.value)}
                                placeholder="Enter condition"
                                className="h-14 w-full border-2 border-ring bg-input px-4 text-base placeholder:text-base placeholder:font-medium placeholder:text-input-text"
                            />
                        </div>
                    )}

                    {selectedNode.type === 'apiCall' && (
                        <div className="space-y-2">
                            <Label htmlFor="api-endpoint" className='text-md font-medium !text-foreground'>API Endpoint</Label>
                            <Input
                                id="api-endpoint"
                                type="text"
                                value={formData.apiEndpoint || ''}
                                onChange={(e) => handleChange('apiEndpoint', e.target.value)}
                                placeholder="Enter API endpoint"
                                className="h-14 w-full border-2 border-ring bg-input px-4 text-base placeholder:text-base placeholder:font-medium placeholder:text-input-text"

                            />
                        </div>
                    )}

                    <CustomButton onClick={onClose}>Close</CustomButton>
                </CardContent>
            </Card>
        );
    }

    return (
        <Card className="w-96 border-ring bg-background">
            <CardHeader>
                <CardTitle className="text-center text-muted text-lg">Flow Components</CardTitle>
                <CardTitle className="text-center text-sm text-muted-foreground">Drag components to the canvas in the order of left to right.</CardTitle>
            </CardHeader>
            <CardContent className="mt-4 space-y-4">
                <div className="flex flex-col gap-4">
                    <div onDragStart={(e) => onDragStart(e, 'condition')} className="w-full">
                        <Button variant="outline" size="sm" className="flex h-12 w-full items-center gap-4" draggable>
                            <GitBranch className="h-4 w-4 text-[#ef4444]" />
                            <span className="text-sm font-semibold">Condition</span>
                        </Button>
                    </div>
                    <div onDragStart={(e) => onDragStart(e, 'message')} className="w-full">
                        <Button variant="outline" size="sm" className="flex h-12 w-full items-center gap-4" draggable>
                            <MessageSquare className="h-4 w-4 text-[#3b82f6]" />
                            <span className="text-sm font-semibold">Message</span>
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

const BuilderPage = ({ chatbot }: { chatbot: any }) => {
    const [nodes, setNodes, onNodesChange] = useNodesState<Node>([]);
    const [edges, setEdges, onEdgesChange] = useEdgesState<FlowEdge>([]);
    const [reactFlowInstance, setReactFlowInstance] = useState<ReactFlowInstance | null>(null);
    const [selectedNode, setSelectedNode] = useState<FlowNode | null>(null);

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

    const onNodeClick = useCallback((event: React.MouseEvent, node: Node) => {
        setSelectedNode(node as FlowNode);
    }, []);

    const updateNodeData = useCallback(
        (nodeId: string, newData: FlowNodeData) => {
            setNodes((nds) =>
                nds.map((node) => {
                    if (node.id === nodeId) {
                        return { ...node, data: newData };
                    }
                    return node;
                }),
            );
        },
        [setNodes],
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

            // Send to Laravel backend
            router.post(route("dashboard.chatbots.builder.store", { chatbot: chatbot.slug }), {
                name: `Flow for ${chatbot.name}`,
                flow_data: flow,
            }, {
                onSuccess: () => {
                    router.reload();
                    setNodes([]);
                    setEdges([]);
                    history.current = [];
                    historyIndex.current = -1;
                    alert('Flow saved successfully!');
                },
                onError: (errors) => {
                    alert('Error saving flow: ' + JSON.stringify(errors));
                }
            });
        }
    }, [reactFlowInstance, chatbot.name]);

    // Initialize history with empty edges
    if (history.current.length === 0) {
        history.current.push([]);
        historyIndex.current = 0;
    }

    const canUndo = historyIndex.current > 0;
    const canRedo = historyIndex.current < history.current.length - 1;

    return (
        <ChatbotLayout botName={chatbot.name} botStatus={chatbot.status}>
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
                    <Button variant="outline">
                        <GitBranch className="h-4 w-4" />
                        View Flow
                    </Button>
                    {historyIndex.current > 0 &&
                        <Button onClick={saveFlow}>
                            <Save className="h-4 w-4" />
                        </Button>}
                </div>
            </div>

            <div className="flex h-[calc(100vh-250px)] gap-6">
                {/* Sidebar */}
                <Sidebar selectedNode={null} onUpdateNode={updateNodeData} onClose={() => { }} />

                <ReactFlow
                    nodes={nodes as Node<FlowNodeData>[]}
                    edges={edges}
                    onNodesChange={onNodesChange}
                    onEdgesChange={onEdgesChange}
                    onConnect={onConnect}
                    onInit={setReactFlowInstance}
                    onDrop={onDrop}
                    onDragOver={onDragOver}
                    onNodeClick={onNodeClick}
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
                        style={{ backgroundColor: 'black' }}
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

                {/* Right Sidebar - Node Editing */}
                {selectedNode && <Sidebar selectedNode={selectedNode} onUpdateNode={updateNodeData} onClose={() => setSelectedNode(null)} />}
            </div>
        </ChatbotLayout>
    );
};

export default BuilderPage;
