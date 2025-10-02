'use client';

import ChatbotLayout from '@/components/ChatbotLayout';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Textarea } from '@/components/ui/textarea';
import { ChatbotModel } from '@/types';
import { Edit, MessageSquare, Plus, Save, Trash2, X, Zap } from 'lucide-react';
import { useState } from 'react';

import { zodResolver } from '@hookform/resolvers/zod';
import { router } from '@inertiajs/react';
import { useFieldArray, useForm } from 'react-hook-form';
import { z } from 'zod';

type ResponseType = 'message' | 'api';

const apiKeySchema = z.object({
    id: z.string(),
    name: z.string().min(1, 'Header name is required'),
    value: z.string().min(1, 'Value is required'),
});

const ruleSchema = z
    .object({
        id: z.string().optional(),
        condition: z.string().min(1, 'Condition is required'),
        responseType: z.enum(['message', 'api']),
        message: z.string().optional(),
        apiUrl: z.string().optional(),
        apiKeys: z.array(apiKeySchema).optional(),
    })
    .refine(
        (data) => {
            if (data.responseType === 'api' && !data.apiUrl) {
                return false;
            }
            return true;
        },
        {
            message: 'API URL is required when response type is API',
            path: ['apiUrl'],
        },
    );

type RuleFormValues = z.infer<typeof ruleSchema>;

export default function Builder({ chatbot }: { chatbot: ChatbotModel }) {
    const [rules, setRules] = useState<RuleFormValues[]>([]);
    const [isSheetOpen, setIsSheetOpen] = useState(false);
    const [editingRule, setEditingRule] = useState<RuleFormValues | null>(null);

    const form = useForm<RuleFormValues>({
        resolver: zodResolver(ruleSchema),
        defaultValues: {
            condition: '',
            responseType: 'message',
            message: '',
            apiUrl: '',
            apiKeys: [],
        },
    });

    const { control, handleSubmit, reset, watch } = form;
    const { fields, append, remove } = useFieldArray({
        control,
        name: 'apiKeys',
    });

    const responseType = watch('responseType');

    const openAddSheet = () => {
        setEditingRule(null);
        reset({
            condition: '',
            responseType: 'message',
            message: '',
            apiUrl: '',
            apiKeys: [],
        });
        setIsSheetOpen(true);
    };

    const openEditSheet = (rule: RuleFormValues) => {
        setEditingRule(rule);
        reset(rule);
        setIsSheetOpen(true);
    };

    const removeRule = (id?: string) => {
        if (!id) return;
        setRules(rules.filter((rule) => rule.id !== id));
    };

    const onSubmit = (values: RuleFormValues) => {
        console.log('Submitting values:', values);

        // If editing, pass the rule ID for update, otherwise create new
        if (editingRule) {
            // router.put(`/rules/${editingRule.id}`, values, {
            //     onSuccess: () => {
            //         setIsSheetOpen(false);
            //         reset();
            //     },
            //     onError: (errors) => {
            //         console.error('Validation errors:', errors);
            //     },
            // });
            console.log('Editting');
        } else {
            router.post(route('dashboard.chatbots.builder.store', {chatbot: chatbot.slug}), values, {
                onSuccess: () => {
                    setIsSheetOpen(false);
                    reset();
                },
                onError: (errors) => {
                    console.error('Validation errors:', errors);
                },
            });
        }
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

            <Card className="border-ring bg-background">
                <CardHeader className="border-b border-ring/70">
                    <div className="mb-4 flex items-center justify-between">
                        <CardTitle>Rules</CardTitle>
                        <Button onClick={openAddSheet} variant="secondary">
                            <Plus className="mr-2 h-4 w-4" />
                            Add Rule
                        </Button>
                        <Sheet open={isSheetOpen} onOpenChange={setIsSheetOpen}>
                            <SheetContent className="w-[600px] overflow-y-auto sm:max-w-[600px]">
                                <SheetHeader>
                                    <SheetTitle>{editingRule ? 'Edit Rule' : 'Add New Rule'}</SheetTitle>
                                    <SheetDescription>Define the condition and response for this rule</SheetDescription>
                                </SheetHeader>

                                <div className="mt-6 space-y-6 px-5">
                                    <Form {...form}>
                                        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                                            {/* Condition */}
                                            <FormField
                                                control={form.control}
                                                name="condition"
                                                render={({ field }) => (
                                                    <FormItem>
                                                        <FormLabel>Condition</FormLabel>
                                                        <FormControl>
                                                            <Input placeholder="e.g., user message contains 'pricing'" {...field} />
                                                        </FormControl>
                                                        <FormDescription>Define when this rule should trigger</FormDescription>
                                                        <FormMessage />
                                                    </FormItem>
                                                )}
                                            />

                                            {/* Response Type */}
                                            <FormField
                                                control={form.control}
                                                name="responseType"
                                                render={({ field }) => (
                                                    <FormItem>
                                                        <FormLabel>Response Type</FormLabel>
                                                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                                                            <FormControl>
                                                                <SelectTrigger>
                                                                    <SelectValue placeholder="Select response type" />
                                                                </SelectTrigger>
                                                            </FormControl>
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
                                                        <FormMessage />
                                                    </FormItem>
                                                )}
                                            />

                                            {/* Message Field */}
                                            {responseType === 'message' && (
                                                <FormField
                                                    control={form.control}
                                                    name="message"
                                                    render={({ field }) => (
                                                        <FormItem>
                                                            <FormLabel>Message Content</FormLabel>
                                                            <FormControl>
                                                                <Textarea rows={5} placeholder="Enter the response message..." {...field} />
                                                            </FormControl>
                                                            <FormMessage />
                                                        </FormItem>
                                                    )}
                                                />
                                            )}

                                            {/* API Config */}
                                            {responseType === 'api' && (
                                                <>
                                                    <FormField
                                                        control={form.control}
                                                        name="apiUrl"
                                                        render={({ field }) => (
                                                            <FormItem>
                                                                <FormLabel>API Endpoint URL</FormLabel>
                                                                <FormControl>
                                                                    <Input placeholder="https://api.example.com/endpoint" {...field} />
                                                                </FormControl>
                                                                <FormMessage />
                                                            </FormItem>
                                                        )}
                                                    />

                                                    {/* API Keys */}
                                                    <div className="space-y-3">
                                                        {fields.map((fieldItem, index) => (
                                                            <Card key={fieldItem.id} className="border-border bg-background">
                                                                <CardContent className="space-y-3 p-4">
                                                                    <FormField
                                                                        control={form.control}
                                                                        name={`apiKeys.${index}.name`}
                                                                        render={({ field }) => (
                                                                            <FormItem>
                                                                                <FormLabel>Header Name</FormLabel>
                                                                                <FormControl>
                                                                                    <Input placeholder="Authorization" {...field} />
                                                                                </FormControl>
                                                                                <FormMessage />
                                                                            </FormItem>
                                                                        )}
                                                                    />
                                                                    <FormField
                                                                        control={form.control}
                                                                        name={`apiKeys.${index}.value`}
                                                                        render={({ field }) => (
                                                                            <FormItem>
                                                                                <FormLabel>Value</FormLabel>
                                                                                <FormControl>
                                                                                    <Input
                                                                                        type="password"
                                                                                        placeholder="Enter key value..."
                                                                                        {...field}
                                                                                    />
                                                                                </FormControl>
                                                                                <FormMessage />
                                                                            </FormItem>
                                                                        )}
                                                                    />
                                                                    <Button type="button" variant="ghost" size="sm" onClick={() => remove(index)}>
                                                                        <X className="h-4 w-4" />
                                                                    </Button>
                                                                </CardContent>
                                                            </Card>
                                                        ))}

                                                        <Button
                                                            type="button"
                                                            variant="outline"
                                                            size="sm"
                                                            onClick={() =>
                                                                append({
                                                                    id: Date.now().toString(),
                                                                    name: '',
                                                                    value: '',
                                                                })
                                                            }
                                                        >
                                                            <Plus className="mr-1 h-4 w-4" />
                                                            Add Key
                                                        </Button>
                                                    </div>
                                                </>
                                            )}

                                            <div className="fixed right-4 bottom-3 flex justify-end gap-3 pt-4">
                                                <Button type="button" variant="outline" onClick={() => setIsSheetOpen(false)}>
                                                    Cancel
                                                </Button>
                                                <Button type="submit">{editingRule ? 'Update Rule' : 'Add Rule'}</Button>
                                            </div>
                                        </form>
                                    </Form>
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
