import ChatbotLayout from '@/components/ChatbotLayout';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Textarea } from '@/components/ui/textarea';
import { ChatbotModel } from '@/types';
import { router } from '@inertiajs/react';
import { Edit, MessageSquare, Plus, Trash2, X, Zap } from 'lucide-react';
import { useState } from 'react';

type ResponseType = 'message' | 'api';

interface ApiKey {
    id: string;
    name: string;
    value: string;
}

interface Rule {
    id: string;
    condition: string;
    responseType: ResponseType;
    message?: string;
    apiUrl?: string;
    apiKeys?: ApiKey[];
}

interface Flow {
    id: string;
    name: string;
    description?: string;
    rules: Rule[];
}

export default function Builder({ chatbot }: { chatbot: ChatbotModel }) {
    const [flows, setFlows] = useState<Flow[]>([]);
    const [isSheetOpen, setIsSheetOpen] = useState(false);
    const [editingFlow, setEditingFlow] = useState<Flow | null>(null);
    const [currentFlow, setCurrentFlow] = useState<Flow>({
        id: '',
        name: '',
        description: '',
        rules: [],
    });
    const [currentRule, setCurrentRule] = useState<Rule>({
        id: '',
        condition: '',
        responseType: 'message',
        message: '',
        apiKeys: [],
    });

    const openAddSheet = () => {
        setEditingFlow(null);
        setCurrentFlow({
            id: '',
            name: '',
            description: '',
            rules: [],
        });
        setIsSheetOpen(true);
    };

    const openEditSheet = (flow: Flow) => {
        setEditingFlow(flow);
        setCurrentFlow({ ...flow });
        setIsSheetOpen(true);
    };

    const removeFlow = (id: string) => {
        setFlows(flows.filter((flow) => flow.id !== id));
    };

    const addRuleToFlow = () => {
        const newRule: Rule = {
            id: Date.now().toString(),
            condition: '',
            responseType: 'message',
            message: '',
            apiKeys: [],
        };
        setCurrentFlow((prev) => ({
            ...prev,
            rules: [...prev.rules, newRule],
        }));
    };

    const removeRuleFromFlow = (ruleId: string) => {
        setCurrentFlow((prev) => ({
            ...prev,
            rules: prev.rules.filter((rule) => rule.id !== ruleId),
        }));
    };

    const updateRuleInFlow = (ruleId: string, field: keyof Rule, value: string) => {
        setCurrentFlow((prev) => ({
            ...prev,
            rules: prev.rules.map((rule) => (rule.id === ruleId ? { ...rule, [field]: value } : rule)),
        }));
    };

    const updateRuleResponseType = (ruleId: string, type: ResponseType) => {
        setCurrentFlow((prev) => ({
            ...prev,
            rules: prev.rules.map((rule) =>
                rule.id === ruleId
                    ? {
                          ...rule,
                          responseType: type,
                          message: '',
                          apiUrl: '',
                          apiKeys: type === 'api' ? [{ id: Date.now().toString(), name: '', value: '' }] : [],
                      }
                    : rule,
            ),
        }));
    };

    const addApiKeyToRule = (ruleId: string) => {
        setCurrentFlow((prev) => ({
            ...prev,
            rules: prev.rules.map((rule) =>
                rule.id === ruleId
                    ? {
                          ...rule,
                          apiKeys: [...(rule.apiKeys || []), { id: Date.now().toString(), name: '', value: '' }],
                      }
                    : rule,
            ),
        }));
    };

    const removeApiKeyFromRule = (ruleId: string, apiKeyId: string) => {
        setCurrentFlow((prev) => ({
            ...prev,
            rules: prev.rules.map((rule) =>
                rule.id === ruleId
                    ? {
                          ...rule,
                          apiKeys: (rule.apiKeys || []).filter((key) => key.id !== apiKeyId),
                      }
                    : rule,
            ),
        }));
    };

    const updateApiKeyInRule = (ruleId: string, apiKeyId: string, field: 'name' | 'value', value: string) => {
        setCurrentFlow((prev) => ({
            ...prev,
            rules: prev.rules.map((rule) =>
                rule.id === ruleId
                    ? {
                          ...rule,
                          apiKeys: (rule.apiKeys || []).map((key) => (key.id === apiKeyId ? { ...key, [field]: value } : key)),
                      }
                    : rule,
            ),
        }));
    };

    const createFlow = () => {
        const payload = {
            name: currentFlow.name,
            description: currentFlow.description,
            rules: currentFlow.rules.map((rule) => ({
                condition: rule.condition,
                response_type: rule.responseType,
                message: rule.message,
                function_id: rule.apiUrl,
            })),
        };

        router.post(route('dashboard.chatbots.builder.store', { chatbot: chatbot.slug }), payload, {
            onSuccess: () => {
                setIsSheetOpen(false);
                // Optionally refresh or update local state
                setFlows([...flows, { ...currentFlow, id: Date.now().toString() }]);
            },
            onError: (errors) => {
                console.error(errors);
            },
        });
    };

    const saveFlow = () => {
        if (editingFlow) {
            setFlows(flows.map((flow) => (flow.id === editingFlow.id ? currentFlow : flow)));
        } else {
            createFlow();
        }
        setIsSheetOpen(false);
    };

    return (
        <ChatbotLayout botName={chatbot.name} botStatus={chatbot.status}>
            <main className="flex-1 p-8">
                <div className="mb-8 flex items-center justify-between">
                    <div>
                        <h1 className="mb-2 text-3xl font-bold text-foreground">Bot Builder</h1>
                        <p className="text-muted-foreground">Create flows with multiple rules to control your chatbot behavior</p>
                    </div>
                </div>

                <Card className="border-ring bg-background py-0">
                    <CardHeader className="border-b border-ring">
                        <div className="flex items-center justify-between py-4">
                            <CardTitle>Flows</CardTitle>
                            <Sheet open={isSheetOpen} onOpenChange={setIsSheetOpen}>
                                <SheetTrigger asChild>
                                    <Button onClick={openAddSheet}>
                                        <Plus className="mr-2 h-4 w-4" />
                                        Add Flow
                                    </Button>
                                </SheetTrigger>
                                <SheetContent className="w-[700px] overflow-y-auto sm:max-w-[700px]">
                                    <SheetHeader>
                                        <SheetTitle>{editingFlow ? 'Edit Flow' : 'Add New Flow'}</SheetTitle>
                                        <SheetDescription>Create a flow with multiple rules that define conditions and responses</SheetDescription>
                                    </SheetHeader>

                                    <div className="mt-6 space-y-6 px-4">
                                        {/* Flow Details */}
                                        <div className="space-y-4">
                                            <div className="space-y-2">
                                                <Label htmlFor="flow-name" className="text-base font-medium">
                                                    Flow Name
                                                </Label>
                                                <Input
                                                    id="flow-name"
                                                    placeholder="e.g., Pricing Inquiries"
                                                    value={currentFlow.name}
                                                    onChange={(e) => setCurrentFlow((prev) => ({ ...prev, name: e.target.value }))}
                                                    className="h-11"
                                                />
                                            </div>
                                            <div className="space-y-2">
                                                <Label htmlFor="flow-description" className="text-base font-medium">
                                                    Description (Optional)
                                                </Label>
                                                <Textarea
                                                    id="flow-description"
                                                    placeholder="Describe what this flow handles..."
                                                    value={currentFlow.description || ''}
                                                    onChange={(e) => setCurrentFlow((prev) => ({ ...prev, description: e.target.value }))}
                                                    rows={2}
                                                    className="resize-none"
                                                />
                                            </div>
                                        </div>

                                        {/* Rules Section */}
                                        <div className="space-y-4">
                                            <div className="flex items-center justify-between">
                                                <Label className="text-base font-medium">Rules</Label>
                                                <Button variant="outline" size="sm" onClick={addRuleToFlow}>
                                                    <Plus className="mr-1 h-3 w-3" />
                                                    Add Rule
                                                </Button>
                                            </div>

                                            {currentFlow.rules.length > 0 ? (
                                                <div className="space-y-4">
                                                    {currentFlow.rules.map((rule, index) => (
                                                        <Card key={rule.id} className="border-border bg-muted/20">
                                                            <CardContent className="space-y-4 pt-6">
                                                                <div className="mb-2 flex items-center justify-between">
                                                                    <Badge variant="outline" className="font-mono">
                                                                        Rule {index + 1}
                                                                    </Badge>
                                                                    {currentFlow.rules.length > 1 && (
                                                                        <Button
                                                                            variant="ghost"
                                                                            size="sm"
                                                                            onClick={() => removeRuleFromFlow(rule.id)}
                                                                            className="h-7 w-7 p-0 text-destructive hover:bg-destructive/10 hover:text-destructive"
                                                                        >
                                                                            <Trash2 className="h-4 w-4" />
                                                                        </Button>
                                                                    )}
                                                                </div>

                                                                {/* Condition */}
                                                                <div className="space-y-2">
                                                                    <Label className="text-sm font-medium">Condition</Label>
                                                                    <Input
                                                                        placeholder="e.g., user message contains 'pricing'"
                                                                        value={rule.condition}
                                                                        onChange={(e) => updateRuleInFlow(rule.id, 'condition', e.target.value)}
                                                                        className="h-10"
                                                                    />
                                                                </div>

                                                                {/* Response Type */}
                                                                <div className="space-y-2">
                                                                    <Label className="text-sm font-medium">Response Type</Label>
                                                                    <Select
                                                                        value={rule.responseType}
                                                                        onValueChange={(value: ResponseType) =>
                                                                            updateRuleResponseType(rule.id, value)
                                                                        }
                                                                    >
                                                                        <SelectTrigger className="h-10">
                                                                            <SelectValue />
                                                                        </SelectTrigger>
                                                                        <SelectContent>
                                                                            <SelectItem value="message">
                                                                                <div className="flex items-center gap-2">
                                                                                    <MessageSquare className="h-4 w-4" />
                                                                                    Plain Message
                                                                                </div>
                                                                            </SelectItem>
                                                                            <SelectItem value="api">
                                                                                <div className="flex items-center gap-2">
                                                                                    <Zap className="h-4 w-4" />
                                                                                    API Call
                                                                                </div>
                                                                            </SelectItem>
                                                                        </SelectContent>
                                                                    </Select>
                                                                </div>

                                                                {/* Response Content */}
                                                                {rule.responseType === 'message' && (
                                                                    <div className="space-y-2">
                                                                        <Label className="flex items-center gap-2 text-sm font-medium">
                                                                            <MessageSquare className="h-4 w-4 text-primary" />
                                                                            Message Content
                                                                        </Label>
                                                                        <Textarea
                                                                            placeholder="Enter the response message..."
                                                                            value={rule.message || ''}
                                                                            onChange={(e) => updateRuleInFlow(rule.id, 'message', e.target.value)}
                                                                            rows={3}
                                                                            className="resize-none"
                                                                        />
                                                                    </div>
                                                                )}

                                                                {rule.responseType === 'api' && (
                                                                    <div className="space-y-3">
                                                                        <div className="space-y-2">
                                                                            <Label className="flex items-center gap-2 text-sm font-medium">
                                                                                <Zap className="h-4 w-4 text-primary" />
                                                                                API Endpoint URL
                                                                            </Label>
                                                                            <Input
                                                                                placeholder="https://api.example.com/endpoint"
                                                                                value={rule.apiUrl || ''}
                                                                                onChange={(e) => updateRuleInFlow(rule.id, 'apiUrl', e.target.value)}
                                                                                className="h-10 font-mono text-sm"
                                                                            />
                                                                        </div>

                                                                        {/* API Keys */}
                                                                        <div className="space-y-2">
                                                                            <div className="flex items-center justify-between">
                                                                                <Label className="text-sm font-medium">API Keys & Headers</Label>
                                                                                <Button
                                                                                    variant="ghost"
                                                                                    size="sm"
                                                                                    onClick={() => addApiKeyToRule(rule.id)}
                                                                                    className="h-7 text-xs"
                                                                                >
                                                                                    <Plus className="mr-1 h-3 w-3" />
                                                                                    Add Key
                                                                                </Button>
                                                                            </div>

                                                                            {rule.apiKeys && rule.apiKeys.length > 0 ? (
                                                                                <div className="space-y-2">
                                                                                    {rule.apiKeys.map((apiKey) => (
                                                                                        <div
                                                                                            key={apiKey.id}
                                                                                            className="space-y-2 rounded-md border border-border bg-background p-3"
                                                                                        >
                                                                                            <div className="flex items-center justify-between">
                                                                                                <Label className="text-xs text-muted-foreground">
                                                                                                    Header Name
                                                                                                </Label>
                                                                                                {rule.apiKeys && rule.apiKeys.length > 1 && (
                                                                                                    <Button
                                                                                                        variant="ghost"
                                                                                                        size="sm"
                                                                                                        onClick={() =>
                                                                                                            removeApiKeyFromRule(rule.id, apiKey.id)
                                                                                                        }
                                                                                                        className="h-5 w-5 p-0 text-destructive hover:bg-destructive/10 hover:text-destructive"
                                                                                                    >
                                                                                                        <X className="h-3 w-3" />
                                                                                                    </Button>
                                                                                                )}
                                                                                            </div>
                                                                                            <Input
                                                                                                placeholder="e.g., Authorization"
                                                                                                value={apiKey.name}
                                                                                                onChange={(e) =>
                                                                                                    updateApiKeyInRule(
                                                                                                        rule.id,
                                                                                                        apiKey.id,
                                                                                                        'name',
                                                                                                        e.target.value,
                                                                                                    )
                                                                                                }
                                                                                                className="h-8 font-mono text-xs"
                                                                                            />
                                                                                            <div>
                                                                                                <Label className="text-xs text-muted-foreground">
                                                                                                    Value
                                                                                                </Label>
                                                                                                <Input
                                                                                                    type="password"
                                                                                                    placeholder="Enter key value..."
                                                                                                    value={apiKey.value}
                                                                                                    onChange={(e) =>
                                                                                                        updateApiKeyInRule(
                                                                                                            rule.id,
                                                                                                            apiKey.id,
                                                                                                            'value',
                                                                                                            e.target.value,
                                                                                                        )
                                                                                                    }
                                                                                                    className="mt-1 h-8 font-mono text-xs"
                                                                                                />
                                                                                            </div>
                                                                                        </div>
                                                                                    ))}
                                                                                </div>
                                                                            ) : (
                                                                                <div className="rounded-lg border border-dashed border-border py-4 text-center text-xs text-muted-foreground">
                                                                                    No API keys added yet
                                                                                </div>
                                                                            )}
                                                                        </div>
                                                                    </div>
                                                                )}
                                                            </CardContent>
                                                        </Card>
                                                    ))}
                                                </div>
                                            ) : (
                                                <div className="rounded-lg border border-dashed border-border py-8 text-center text-sm text-muted-foreground">
                                                    No rules added yet. Click "Add Rule" to create your first rule.
                                                </div>
                                            )}
                                        </div>

                                        <div className="flex justify-end gap-3 border-t pt-4">
                                            <Button variant="outline" onClick={() => setIsSheetOpen(false)}>
                                                Cancel
                                            </Button>
                                            <Button onClick={saveFlow}>{editingFlow ? 'Update Flow' : 'Add Flow'}</Button>
                                        </div>
                                    </div>
                                </SheetContent>
                            </Sheet>
                        </div>
                    </CardHeader>
                    <CardContent className="p-0">
                        {flows.length > 0 ? (
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead className="w-[80px]">#</TableHead>
                                        <TableHead>Flow Name</TableHead>
                                        <TableHead>Description</TableHead>
                                        <TableHead className="w-[120px] text-center">Rules</TableHead>
                                        <TableHead className="w-[100px] text-right">Actions</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {flows.map((flow, index) => (
                                        <TableRow key={flow.id}>
                                            <TableCell className="font-medium">{index + 1}</TableCell>
                                            <TableCell className="font-semibold">
                                                {flow.name || <span className="text-muted-foreground">Untitled Flow</span>}
                                            </TableCell>
                                            <TableCell className="text-sm text-muted-foreground">{flow.description || '-'}</TableCell>
                                            <TableCell className="text-center">
                                                <Badge variant="secondary">
                                                    {flow.rules.length} {flow.rules.length === 1 ? 'rule' : 'rules'}
                                                </Badge>
                                            </TableCell>
                                            <TableCell className="text-right">
                                                <div className="flex items-center justify-end gap-2">
                                                    <Button variant="ghost" size="sm" onClick={() => openEditSheet(flow)}>
                                                        <Edit className="h-4 w-4" />
                                                    </Button>
                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        onClick={() => removeFlow(flow.id)}
                                                        className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                                                    >
                                                        <Trash2 className="h-4 w-4" />
                                                    </Button>
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        ) : (
                            <div className="flex flex-col items-center justify-center py-12 text-center">
                                <MessageSquare className="mb-4 h-12 w-12 text-muted-foreground/50" />
                                <h3 className="mb-2 text-lg font-semibold">No flows yet</h3>
                                <p className="mb-4 text-sm text-muted-foreground">Get started by creating your first flow with rules</p>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </main>
        </ChatbotLayout>
    );
}
