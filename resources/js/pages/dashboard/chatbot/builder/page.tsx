import { useState, useCallback, useEffect, useRef } from 'react';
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
import { GitBranch, MessageSquare, Redo, Save, Trash2, Undo, X, Zap } from 'lucide-react';
import { toast } from 'sonner';

// --------------------------------------------
// Types
// --------------------------------------------
type FlowNodeData = {
    label: string;
    content?: string;
    condition?: string;
    apiEndpoint?: string;
};

type FlowNode = Node<FlowNodeData>;
type FlowEdge = Edge;

type FlowSnapshot = {
    nodes: Node[];
    edges: Edge[];
};

// utility deep clone (safe fallback)
const deepClone = <T,>(obj: T): T => JSON.parse(JSON.stringify(obj));

// --------------------------------------------
// useHistory hook (push, undo, redo) with debounce
// --------------------------------------------
function useHistory(initial: FlowSnapshot, debounceMs = 200) {
    const historyRef = useRef<FlowSnapshot[]>([deepClone(initial)]);
    const indexRef = useRef<number>(0);
    const isRestoring = useRef<boolean>(false);

    const [canUndo, setCanUndo] = useState(false);
    const [canRedo, setCanRedo] = useState(false);

    // debounce timer to avoid flooding history while dragging
    const timerRef = useRef<number | null>(null);

    const pushImmediate = useCallback((snapshot: FlowSnapshot) => {
        if (isRestoring.current) return;

        const clone = deepClone(snapshot);
        const last = historyRef.current[indexRef.current];

        // Prevent duplicate consecutive entries
        if (JSON.stringify(last) === JSON.stringify(clone)) return;

        // If we've undone and then make a new change -> drop future
        if (indexRef.current < historyRef.current.length - 1) {
            historyRef.current = historyRef.current.slice(0, indexRef.current + 1);
        }

        historyRef.current.push(clone);
        indexRef.current = historyRef.current.length - 1;

        setCanUndo(indexRef.current > 0);
        setCanRedo(false);
    }, []);

    // debounced push: call this on every nodes/edges change
    const push = useCallback((snapshot: FlowSnapshot) => {
        if (isRestoring.current) return;
        if (timerRef.current) {
            clearTimeout(timerRef.current);
            timerRef.current = null;
        }
        timerRef.current = window.setTimeout(() => {
            pushImmediate(snapshot);
            timerRef.current = null;
        }, debounceMs);
    }, [debounceMs, pushImmediate]);

    const undo = useCallback((apply: (s: FlowSnapshot) => void) => {
        if (indexRef.current <= 0) return;
        indexRef.current -= 1;
        const snapshot = deepClone(historyRef.current[indexRef.current]);
        isRestoring.current = true;
        apply(snapshot);
        isRestoring.current = false;

        setCanUndo(indexRef.current > 0);
        setCanRedo(indexRef.current < historyRef.current.length - 1);
    }, []);

    const redo = useCallback((apply: (s: FlowSnapshot) => void) => {
        if (indexRef.current >= historyRef.current.length - 1) return;
        indexRef.current += 1;
        const snapshot = deepClone(historyRef.current[indexRef.current]);
        isRestoring.current = true;
        apply(snapshot);
        isRestoring.current = false;

        setCanUndo(indexRef.current > 0);
        setCanRedo(indexRef.current < historyRef.current.length - 1);
    }, []);

    // cleanup timer on unmount
    useEffect(() => {
        return () => {
            if (timerRef.current) {
                clearTimeout(timerRef.current);
            }
        };
    }, []);

    return { push, pushImmediate, undo, redo, canUndo, canRedo, isRestoringRef: isRestoring, historyRef, indexRef };
}

// --------------------------------------------
// Node components
// --------------------------------------------
const MessageNode = ({ data, id }: { data: FlowNodeData; id: string }) => (
    <div className="relative min-w-[150px] rounded-lg border-2 border-ring bg-black p-3 shadow-md">
        <Handle type="source" position={Position.Right} id={`${id}-right`} style={{ background: '#555', right: '-5px' }} isConnectable />
        <Handle type="target" position={Position.Left} id={`${id}-left`} style={{ background: '#555', left: '-5px' }} isConnectable />

        <div className="mb-2 flex items-center justify-center gap-2 border-b border-ring pb-2">
            <MessageSquare className="h-3 w-3 text-[#3b82f6]" />
            <strong style={{ fontSize: '12px', color: '#3b82f6' }}>Message</strong>
        </div>
        <div className="line-clamp-1 max-w-[150px] text-center text-[10px] font-semibold text-muted">{data.content || 'New message node'}</div>
    </div>
);

const ConditionNode = ({ data, id }: { data: FlowNodeData; id: string }) => (
    <div className="relative min-w-[150px] rounded-lg border-2 border-ring bg-black p-3 shadow-md">
        <Handle type="source" position={Position.Right} id={`${id}-right`} style={{ background: '#555', right: '-5px' }} isConnectable />
        <Handle type="target" position={Position.Left} id={`${id}-left`} style={{ background: '#555', left: '-5px' }} isConnectable />

        <div className="mb-2 flex items-center justify-center gap-2 border-b border-ring pb-2">
            <GitBranch className="h-4 w-4 text-[#ef4444]" />
            <strong style={{ fontSize: '12px', color: '#ef4444' }}>Condition</strong>
        </div>
        <div className="line-clamp-1 max-w-[150px] text-center text-[10px] font-semibold text-muted">{data.condition || 'Condition not set'}</div>
    </div>
);

const ApiRequestNode = ({ data, id }: { data: FlowNodeData; id: string }) => (
    <div className="relative min-w-[150px] rounded-lg border-2 border-ring bg-black p-3 shadow-md">
        <Handle type="source" position={Position.Right} id={`${id}-right`} style={{ background: '#555', right: '-5px' }} isConnectable />
        <Handle type="target" position={Position.Left} id={`${id}-left`} style={{ background: '#555', left: '-5px' }} isConnectable />

        <div className="mb-2 flex items-center justify-center gap-2 border-b border-ring pb-2">
            <Zap className="h-4 w-4 text-[#10b981]" />
            <strong style={{ fontSize: '12px', color: '#10b981' }}>API Request</strong>
        </div>
        <div className="line-clamp-1 max-w-[150px] text-center text-[10px] font-semibold text-muted">{data.apiEndpoint || 'API endpoint not set'}</div>
    </div>
);

const nodeTypes: NodeTypes = {
    message: ({ data, id }) => <MessageNode data={data} id={id!} />,
    condition: ({ data, id }) => <ConditionNode data={data} id={id!} />,
    apiRequest: ({ data, id }) => <ApiRequestNode data={data} id={id!} />,
};

// --------------------------------------------
// Sidebar (drag handlers + edit UI)
// --------------------------------------------
const Sidebar = ({
    selectedNode,
    onUpdateNode,
    onClose,
    onDeleteNode,
}: {
    selectedNode?: FlowNode | null;
    onUpdateNode: (nodeId: string, data: FlowNodeData) => void;
    onClose: () => void;
    onDeleteNode: (nodeId: string) => void;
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

    const handleDelete = () => {
        if (selectedNode) {
            onDeleteNode(selectedNode.id);
            onClose();
        }
    };

    if (selectedNode) {
        return (
            <Card className="w-96 border-ring bg-background">
                <CardHeader>
                    <CardTitle className="text-center text-lg text-muted capitalize">Edit {selectedNode.type == "apiRequest" ? "API Request" : selectedNode.type} Node</CardTitle>
                </CardHeader>
                <CardContent className="mt-4 space-y-4">
                    {selectedNode.type === 'message' && (
                        <div className="space-y-2">
                            <Label htmlFor="message-content" className="text-md font-medium !text-foreground">Message Content</Label>
                            <Textarea
                                id="message-content"
                                value={formData.content || ''}
                                onChange={(e) => handleChange('content', e.target.value)}
                                placeholder="E.g: Are you sure you want to proceed with the order?"
                                className="h-64 w-full px-4 py-4 text-base placeholder:text-base placeholder:font-medium placeholder:text-input-text"
                            />
                        </div>
                    )}

                    {selectedNode.type === 'condition' && (
                        <div className="space-y-2">
                            <Label htmlFor="condition" className="text-md font-medium !text-foreground">Condition</Label>
                            <Input
                                id="condition"
                                type="text"
                                value={formData.condition || ''}
                                onChange={(e) => handleChange('condition', e.target.value)}
                                placeholder="Eg: User says he wants to make an order"
                                className="h-14 w-full border-2 border-ring bg-input px-4 text-base placeholder:text-base placeholder:font-medium placeholder:text-input-text"
                            />
                        </div>
                    )}

                    {selectedNode.type === 'apiRequest' && (
                        <div className="space-y-2">
                            <Label htmlFor="api-endpoint" className="text-md font-medium !text-foreground">API Endpoint</Label>
                            <Input
                                id="api-endpoint"
                                type="text"
                                value={formData.apiEndpoint || ''}
                                onChange={(e) => handleChange('apiEndpoint', e.target.value)}
                                placeholder="Eg: https://example.com/api?apiKey=1234567890"
                                className="h-14 w-full border-2 border-ring bg-input px-4 text-base placeholder:text-base placeholder:font-medium placeholder:text-input-text"
                            />
                        </div>
                    )}

                    <div className="flex flex-col gap-3">
                        <CustomButton onClick={onClose} className="flex-1" icon={X} iconPosition="left">Close</CustomButton>
                        <CustomButton variant="destructive" onClick={handleDelete} icon={Trash2} iconPosition="left">Delete Node</CustomButton>
                    </div>
                </CardContent>
            </Card>
        );
    }

    return (
        <Card className="w-96 border-ring bg-background">
            <CardHeader>
                <CardTitle className="text-center text-lg text-muted">Flow Components</CardTitle>
                <CardTitle className="text-center text-sm text-muted-foreground">Drag components to the canvas in the order of left to right.</CardTitle>
            </CardHeader>
            <CardContent className="mt-4 space-y-4">
                <div className="flex flex-col gap-4">
                    <div onDragStart={(e) => onDragStart(e, 'condition')} draggable className="w-full">
                        <Button variant="outline" size="sm" className="flex h-12 w-full items-center gap-4">
                            <GitBranch className="h-4 w-4 text-[#ef4444]" />
                            <span className="text-sm font-semibold">Condition</span>
                        </Button>
                    </div>
                    <div onDragStart={(e) => onDragStart(e, 'message')} draggable className="w-full">
                        <Button variant="outline" size="sm" className="flex h-12 w-full items-center gap-4">
                            <MessageSquare className="h-4 w-4 text-[#3b82f6]" />
                            <span className="text-sm font-semibold">Message</span>
                        </Button>
                    </div>
                    <div onDragStart={(e) => onDragStart(e, 'apiRequest')} draggable className="w-full">
                        <Button variant="outline" size="sm" className="flex h-12 w-full items-center gap-4">
                            <Zap className="h-4 w-4 text-[#10b981]" />
                            <span className="text-sm font-semibold">API Request</span>
                        </Button>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
};

// --------------------------------------------
// BuilderPage (main)
// --------------------------------------------
const BuilderPage = ({ chatbot }: { chatbot: any }) => {
    // Parse saved flow data if it exists - handle both string and object formats
    const savedFlow =
        chatbot.flow && typeof chatbot.flow.flow_data === 'string' ? JSON.parse(chatbot.flow.flow_data) : chatbot.flow?.flow_data || null;

    // initial nodes/edges
    const initialNodes = (savedFlow?.nodes as Node[]) || [];
    const initialEdges = (savedFlow?.edges as Edge[]) || [];

    // useNodesState/useEdgesState so ReactFlow drag works out-of-the-box
    const [nodes, setNodes, onNodesChange] = useNodesState<Node>(initialNodes);
    const [edges, setEdges, onEdgesChange] = useEdgesState<FlowEdge>(initialEdges);

    const [reactFlowInstance, setReactFlowInstance] = useState<ReactFlowInstance | null>(null);
    const [selectedNode, setSelectedNode] = useState<FlowNode | null>(null);
    const [isSaving, setIsSaving] = useState(false);

    // History (debounced)
    const initialSnapshot: FlowSnapshot = { nodes: initialNodes, edges: initialEdges };
    const history = useHistory(initialSnapshot, 180); // small debounce to avoid flood during drag

    // Push initial snapshot immediately (history constructor already did a clone, but ensure button states)
    useEffect(() => {
        // nothing needed: history created with initial snapshot
    }, []);

    // Whenever nodes or edges change (user action) and we're not restoring, debounce push
    useEffect(() => {
        if (!history.isRestoringRef.current) {
            history.push({ nodes: nodes, edges: edges });
        }
    }, [nodes, edges, history]);

    // React Flow init
    const onInit = useCallback(
        (instance: ReactFlowInstance) => {
            setReactFlowInstance(instance);
            if (savedFlow?.viewport) {
                instance.setViewport(savedFlow.viewport);
            } else if (savedFlow?.nodes && savedFlow.nodes.length > 0) {
                setTimeout(() => instance.fitView(), 100);
            }
        },
        [savedFlow],
    );

    // Drag + drop handlers for canvas
    const onDragOver = useCallback((event: React.DragEvent) => {
        event.preventDefault();
        event.dataTransfer.dropEffect = 'move';
    }, []);

    const onDrop = useCallback(
        (event: React.DragEvent) => {
            event.preventDefault();
            if (!reactFlowInstance) return;

            const type = event.dataTransfer.getData('application/reactflow');
            if (!type) return;

            // Convert screen coords to flow coords. support both APIs
            const position = (reactFlowInstance as any).screenToFlowPosition
                ? (reactFlowInstance as any).screenToFlowPosition({ x: event.clientX, y: event.clientY })
                : (reactFlowInstance as any).project
                ? (reactFlowInstance as any).project({ x: event.clientX, y: event.clientY })
                : { x: event.clientX, y: event.clientY };

            const newNode: FlowNode = {
                id: `${Date.now()}`,
                type,
                position,
                data: { label: `${type} node` },
            };

            setNodes((nds) => nds.concat(newNode));
            // effect will debounce and push history
        },
        [reactFlowInstance, setNodes],
    );

    // onConnect
    const onConnect = useCallback(
        (params: Connection) => {
            setEdges((eds) => addEdge({ ...params, type: 'smoothstep' }, eds));
        },
        [setEdges],
    );

    const onNodeClick = useCallback((event: React.MouseEvent, node: Node) => {
        setSelectedNode(node as FlowNode);
    }, []);

    // Update a node's data (used by Sidebar)
    const updateNodeData = useCallback(
        (nodeId: string, newData: FlowNodeData) => {
            setNodes((nds) => nds.map((node) => (node.id === nodeId ? { ...node, data: newData } : node)));
        },
        [setNodes],
    );

    // Delete a node and connected edges
    const deleteNode = useCallback(
        (nodeId: string) => {
            setNodes((nds) => nds.filter((n) => n.id !== nodeId));
            setEdges((eds) => eds.filter((e) => e.source !== nodeId && e.target !== nodeId));
            setSelectedNode(null);
            toast.success('Node deleted successfully');
        },
        [setNodes, setEdges],
    );

    // Undo / Redo wiring (apply snapshot without pushing history)
const undo = useCallback(() => {
    history.undo((snapshot) => {
        setNodes([...deepClone(snapshot.nodes)]); // force new refs
        setEdges([...deepClone(snapshot.edges)]);
        setSelectedNode(null);
    });
}, [history, setNodes, setEdges]);

const redo = useCallback(() => {
    history.redo((snapshot) => {
        setNodes([...deepClone(snapshot.nodes)]); // force new refs
        setEdges([...deepClone(snapshot.edges)]);
        setSelectedNode(null);
    });
}, [history, setNodes, setEdges]);

    const saveFlow = useCallback(() => {
        if (reactFlowInstance && !isSaving) {
            setIsSaving(true);
            const flow = reactFlowInstance.toObject();

            router.post(
                route('dashboard.chatbots.builder.store', { chatbot: chatbot.slug }),
                {
                    name: `Flow for ${chatbot.name}`,
                    flow_data: flow,
                },
                {
                    onSuccess: () => {
                        setIsSaving(false);
                        toast.success('Flow builder has been successfully saved');
                        router.reload();
                    },
                    onError: (errors) => {
                        setIsSaving(false);
                        console.error('Error saving flow:', errors);
                        toast.error('Error saving flow: ' + JSON.stringify(errors));
                    },
                },
            );
        }
    }, [reactFlowInstance, chatbot.name, chatbot.slug, isSaving]);

    const hasSavedFlow = chatbot.flow && chatbot.flow.flow_data;

    return (
        <ChatbotLayout botName={chatbot.name} botStatus={chatbot.status}>
            <div className="mb-8 flex items-center justify-between">
                <div>
                    <h1 className="mb-2 text-3xl font-bold text-foreground">Flow Builder</h1>
                    <p className="text-muted-foreground">Design your chatbot's conversation flow visually</p>
                </div>

                <div className="flex gap-3">
                    <Button variant="outline" onClick={undo} disabled={!history.canUndo}>
                        <Undo className="h-4 w-4" />
                        Undo
                    </Button>
                    <Button variant="outline" onClick={redo} disabled={!history.canRedo}>
                        <Redo className="h-4 w-4" />
                        Redo
                    </Button>
                    {(nodes.length > 0 || edges.length > 0) && (
                        <Button onClick={saveFlow} disabled={isSaving}>
                            <Save className="h-4 w-4" />
                            {isSaving ? 'Saving...' : 'Save'}
                        </Button>
                    )}
                </div>
            </div>

            <div className="flex h-[calc(100vh-250px)] gap-6" tabIndex={0}>
                {/* Left Sidebar */}
                <Sidebar
                    selectedNode={null}
                    onUpdateNode={updateNodeData}
                    onClose={() => {}}
                    onDeleteNode={deleteNode}
                />

                {/* Canvas */}
                <div className="relative flex-1">
                    <ReactFlow
                        nodes={nodes as Node<FlowNodeData>[]}
                        edges={edges}
                        onNodesChange={(changes) => onNodesChange(changes)}
                        onEdgesChange={(changes) => onEdgesChange(changes)}
                        onConnect={onConnect}
                        onInit={onInit}
                        onDrop={onDrop}
                        onDragOver={onDragOver}
                        onNodeClick={onNodeClick}
                        nodeTypes={nodeTypes}
                        connectionLineType={ConnectionLineType.SmoothStep}
                        fitView
                        selectNodesOnDrag={false}
                        deleteKeyCode={['Delete', 'Backspace']}
                        className="rounded-lg border-2 border-ring"
                    >
                        <Controls />
                        <MiniMap
                            nodeColor={(n) => {
                                if (n.type === 'message') return '#3b82f6';
                                if (n.type === 'condition') return '#ef4444';
                                if (n.type === 'apiRequest') return '#10b981';
                                return '#ff0';
                            }}
                            style={{ backgroundColor: 'black' }}
                        />
                        <Background variant={BackgroundVariant.Dots} gap={12} size={1} />
                    </ReactFlow>

                    {/* Canvas placeholder */}
                    {nodes.length === 0 && !hasSavedFlow && (
                        <div className="absolute inset-0 flex items-center justify-center rounded-lg">
                            <div className="text-center">
                                <GitBranch className="mx-auto mb-4 h-16 w-16 text-muted-foreground" />
                                <h3 className="mb-2 text-xl font-medium text-foreground">Visual Flow Builder</h3>
                                <p className="mb-4 text-muted-foreground">Drag nodes from the sidebar to build your conversation flow</p>
                            </div>
                        </div>
                    )}
                </div>

                {/* Right Sidebar - editing */}
                {selectedNode && (
                    <Sidebar
                        selectedNode={selectedNode}
                        onUpdateNode={updateNodeData}
                        onClose={() => setSelectedNode(null)}
                        onDeleteNode={deleteNode}
                    />
                )}
            </div>
        </ChatbotLayout>
    );
};

export default BuilderPage;
