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
import { Edit, MessageSquare, Plus, Save, Trash2, X, Zap } from 'lucide-react';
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

export default function Builder({ chatbot }: { chatbot: ChatbotModel }) {
    const [rules, setRules] = useState<Rule[]>([]);
    const [isSheetOpen, setIsSheetOpen] = useState(false);
    const [editingRule, setEditingRule] = useState<Rule | null>(null);
    const [currentRule, setCurrentRule] = useState<Rule>({
        id: '',
        condition: '',
        responseType: 'message',
        message: '',
        apiKeys: [],
    });

    const openAddSheet = () => {
        setEditingRule(null);
        setCurrentRule({
            id: '',
            condition: '',
            responseType: 'message',
            message: '',
            apiKeys: [],
        });
        setIsSheetOpen(true);
    };

    const openEditSheet = (rule: Rule) => {
        setEditingRule(rule);
        setCurrentRule({ ...rule });
        setIsSheetOpen(true);
    };

    const removeRule = (id: string) => {
        setRules(rules.filter((rule) => rule.id !== id));
    };

    const updateCurrentRule = (field: keyof Rule, value: string) => {
        setCurrentRule((prev) => ({ ...prev, [field]: value }));
    };

    const updateResponseType = (type: ResponseType) => {
        setCurrentRule((prev) => ({
            ...prev,
            responseType: type,
            message: '',
            apiUrl: '',
            apiKeys: type === 'api' ? [{ id: Date.now().toString(), name: '', value: '' }] : [],
        }));
    };

    const addApiKey = () => {
        setCurrentRule((prev) => ({
            ...prev,
            apiKeys: [...(prev.apiKeys || []), { id: Date.now().toString(), name: '', value: '' }],
        }));
    };

    const removeApiKey = (apiKeyId: string) => {
        setCurrentRule((prev) => ({
            ...prev,
            apiKeys: (prev.apiKeys || []).filter((key) => key.id !== apiKeyId),
        }));
    };

    const updateApiKey = (apiKeyId: string, field: 'name' | 'value', value: string) => {
        setCurrentRule((prev) => ({
            ...prev,
            apiKeys: (prev.apiKeys || []).map((key) => (key.id === apiKeyId ? { ...key, [field]: value } : key)),
        }));
    };

    const saveRule = () => {
        if (editingRule) {
            setRules(rules.map((rule) => (rule.id === editingRule.id ? currentRule : rule)));
        } else {
            setRules([...rules, { ...currentRule, id: Date.now().toString() }]);
        }
        setIsSheetOpen(false);
    };

    return (
        <ChatbotLayout botName={chatbot.name} botStatus={chatbot.status}>
            <div className="mb-8 flex items-center justify-between">
                <div>
                    <h1 className="mb-2 text-3xl font-bold text-foreground">Bot Builder</h1>
                    <p className="text-muted-foreground">Define conditions and responses for your chatbot</p>
                </div>

                <Button>
                    <Save className="mr-2 h-4 w-4" />
                    Save Rules
                </Button>
            </div>

            <Card className='bg-background border-ring'>
                <CardHeader className="border-b border-ring/70">
                    <div className="flex items-center justify-between mb-4">
                        <CardTitle>Rules</CardTitle>
                        <Sheet open={isSheetOpen} onOpenChange={setIsSheetOpen}>
                            <SheetTrigger asChild>
                                <Button onClick={openAddSheet} variant="secondary">
                                    <Plus className="mr-2 h-4 w-4" />
                                    Add Rule
                                </Button>
                            </SheetTrigger>
                            <SheetContent className="w-[600px] overflow-y-auto sm:max-w-[600px]">
                                <SheetHeader>
                                    <SheetTitle>{editingRule ? 'Edit Rule' : 'Add New Rule'}</SheetTitle>
                                    <SheetDescription>Define the condition and response for this rule</SheetDescription>
                                </SheetHeader>

                                <div className="mt-6 space-y-6 px-5">
                                    {/* Condition */}
                                    <div className="space-y-2">
                                        <Label htmlFor="condition" className="text-base font-medium">
                                            Condition
                                        </Label>
                                        <Input
                                            id="condition"
                                            placeholder="e.g., user message contains 'pricing'"
                                            value={currentRule.condition}
                                            onChange={(e) => updateCurrentRule('condition', e.target.value)}
                                            className="h-11"
                                        />
                                        <p className="text-xs text-muted-foreground">Define when this rule should trigger</p>
                                    </div>

                                    {/* Response Type */}
                                    <div className="space-y-2">
                                        <Label htmlFor="response-type" className="text-base font-medium">
                                            Response Type
                                        </Label>
                                        <Select value={currentRule.responseType} onValueChange={(value: ResponseType) => updateResponseType(value)}>
                                            <SelectTrigger id="response-type" className="h-11">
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
                                    {currentRule.responseType === 'message' && (
                                        <Card className="border-border bg-muted/20">
                                            <CardContent className="space-y-2 pt-6">
                                                <div className="mb-3 flex items-center gap-2">
                                                    <MessageSquare className="h-4 w-4 text-primary" />
                                                    <Label htmlFor="message" className="text-base font-medium">
                                                        Message Content
                                                    </Label>
                                                </div>
                                                <Textarea
                                                    id="message"
                                                    placeholder="Enter the response message that will be sent to the user..."
                                                    value={currentRule.message || ''}
                                                    onChange={(e) => updateCurrentRule('message', e.target.value)}
                                                    rows={5}
                                                    className="resize-none"
                                                />
                                            </CardContent>
                                        </Card>
                                    )}

                                    {currentRule.responseType === 'api' && (
                                        <Card className="border-border bg-muted/20">
                                            <CardContent className="space-y-4 pt-6">
                                                <div className="mb-2 flex items-center gap-2">
                                                    <Zap className="h-4 w-4 text-primary" />
                                                    <h3 className="text-base font-medium">API Configuration</h3>
                                                </div>

                                                <div className="space-y-2">
                                                    <Label htmlFor="api-url">API Endpoint URL</Label>
                                                    <Input
                                                        id="api-url"
                                                        placeholder="https://api.example.com/endpoint"
                                                        value={currentRule.apiUrl || ''}
                                                        onChange={(e) => updateCurrentRule('apiUrl', e.target.value)}
                                                        className="h-11 font-mono text-sm"
                                                    />
                                                </div>

                                                {/* API Keys Section */}
                                                <div className="space-y-3 pt-2">
                                                    <div className="flex items-center justify-between">
                                                        <Label className="text-sm font-medium">API Keys & Headers</Label>
                                                        <Button variant="outline" size="sm" onClick={addApiKey}>
                                                            <Plus className="mr-1 h-3 w-3" />
                                                            Add Key
                                                        </Button>
                                                    </div>

                                                    {currentRule.apiKeys && currentRule.apiKeys.length > 0 ? (
                                                        <div className="space-y-3">
                                                            {currentRule.apiKeys.map((apiKey) => (
                                                                <Card key={apiKey.id} className="border-border bg-background">
                                                                    <CardContent className="p-4">
                                                                        <div className="space-y-3">
                                                                            <div className="flex items-center justify-between">
                                                                                <Label className="text-xs text-muted-foreground">Header Name</Label>
                                                                                {currentRule.apiKeys && currentRule.apiKeys.length > 1 && (
                                                                                    <Button
                                                                                        variant="ghost"
                                                                                        size="sm"
                                                                                        onClick={() => removeApiKey(apiKey.id)}
                                                                                        className="h-6 w-6 p-0 text-destructive hover:bg-destructive/10 hover:text-destructive"
                                                                                    >
                                                                                        <X className="h-3 w-3" />
                                                                                    </Button>
                                                                                )}
                                                                            </div>
                                                                            <Input
                                                                                placeholder="e.g., Authorization, X-API-Key"
                                                                                value={apiKey.name}
                                                                                onChange={(e) => updateApiKey(apiKey.id, 'name', e.target.value)}
                                                                                className="h-9 font-mono text-sm"
                                                                            />
                                                                            <div>
                                                                                <Label className="text-xs text-muted-foreground">Value</Label>
                                                                                <Input
                                                                                    type="password"
                                                                                    placeholder="Enter key value..."
                                                                                    value={apiKey.value}
                                                                                    onChange={(e) => updateApiKey(apiKey.id, 'value', e.target.value)}
                                                                                    className="mt-1.5 h-9 font-mono text-sm"
                                                                                />
                                                                            </div>
                                                                        </div>
                                                                    </CardContent>
                                                                </Card>
                                                            ))}
                                                        </div>
                                                    ) : (
                                                        <div className="rounded-lg border border-dashed border-border py-6 text-center text-sm text-muted-foreground">
                                                            No API keys added yet. Click "Add Key" to add authentication headers.
                                                        </div>
                                                    )}
                                                </div>
                                            </CardContent>
                                        </Card>
                                    )}

                                    <div className="flex justify-end gap-3 pt-4 fixed bottom-3 right-4">
                                        <Button variant="outline" onClick={() => setIsSheetOpen(false)}>
                                            Cancel
                                        </Button>
                                        <Button onClick={saveRule}>{editingRule ? 'Update Rule' : 'Add Rule'}</Button>
                                    </div>
                                </div>
                            </SheetContent>
                        </Sheet>
                    </div>
                </CardHeader>
                <CardContent className="p-0">
                    {rules.length > 0 ? (
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead className="w-[80px]">#</TableHead>
                                    <TableHead>Condition</TableHead>
                                    <TableHead className="w-[150px]">Action Type</TableHead>
                                    <TableHead className="w-[100px] text-right">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {rules.map((rule, index) => (
                                    <TableRow key={rule.id}>
                                        <TableCell className="font-medium">{index + 1}</TableCell>
                                        <TableCell className="font-mono text-sm">
                                            {rule.condition || <span className="text-muted-foreground">No condition</span>}
                                        </TableCell>
                                        <TableCell>
                                            <Badge variant={rule.responseType === 'message' ? 'default' : 'secondary'}>
                                                {rule.responseType === 'message' ? (
                                                    <>
                                                        <MessageSquare className="mr-1 h-3 w-3" /> Message
                                                    </>
                                                ) : (
                                                    <>
                                                        <Zap className="mr-1 h-3 w-3" /> API Call
                                                    </>
                                                )}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <div className="flex items-center justify-end gap-2">
                                                <Button variant="ghost" size="sm" onClick={() => openEditSheet(rule)}>
                                                    <Edit className="h-4 w-4" />
                                                </Button>
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    onClick={() => removeRule(rule.id)}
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
                            <h3 className="mb-2 text-lg font-semibold">No rules yet</h3>
                            <p className="mb-4 text-sm text-muted-foreground">Get started by adding your first rule</p>
                        </div>
                    )}
                </CardContent>
            </Card>
        </ChatbotLayout>
    );
}
