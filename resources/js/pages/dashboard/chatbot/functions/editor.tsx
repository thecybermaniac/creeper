import ChatbotLayout from '@/components/ChatbotLayout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { ChatbotModel } from '@/types';
import { router, usePage } from '@inertiajs/react';
import { ArrowLeft, Plus, Save, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';

interface EnvVariable {
    key: string;
    value: string;
}

export default function FunctionEditor({ chatbot, functions = [] }: { chatbot: ChatbotModel; functions: any[] }) {
    const url = usePage().url;
    const searchParams = new URLSearchParams(url.split('?')[1] || '');
    const functionId = searchParams.get('function');
    const isEditing = functionId !== null;

    const selectedFunction = isEditing ? functions.find((f) => f.id.toString() === functionId) : null;

    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    const [code, setCode] = useState('');
    const [envVariables, setEnvVariables] = useState<EnvVariable[]>([]);

    useEffect(() => {
        if (selectedFunction) {
            setName(selectedFunction.name || '');
            setDescription(selectedFunction.description || '');
            setCode(selectedFunction.code || '');
            setEnvVariables(selectedFunction.env_variables || []);
        }
    }, [selectedFunction]);

    const addEnvVariable = () => {
        setEnvVariables([...envVariables, { key: '', value: '' }]);
    };

    const removeEnvVariable = (index: number) => {
        setEnvVariables(envVariables.filter((_, i) => i !== index));
    };

    const updateEnvVariable = (index: number, field: 'key' | 'value', value: string) => {
        const updated = [...envVariables];
        updated[index][field] = value;
        setEnvVariables(updated);
    };

    const handleSave = () => {
        if (!name.trim()) return toast.error('Function name is required');

        const payload = {
            chatbot_id: chatbot.id,
            name,
            description,
            code,
            env_variables: JSON.stringify(envVariables),
        };

        if (isEditing) {
            router.put(
                route('dashboard.chatbots.functions.update', {
                    chatbot: chatbot.slug,
                    function: functionId,
                }),
                payload,
                {
                    onSuccess: () => {
                        toast.success('Function updated successfully');
                        router.get(route('dashboard.chatbots.functions.index', { chatbot: chatbot.slug }));
                    },
                    onError: (e) => console.error(e),
                },
            );
        } else {
            router.post(route('dashboard.chatbots.functions.store', { chatbot: chatbot.slug }), payload, {
                onSuccess: () => {
                    toast.success('Function created');
                    router.get(route('dashboard.chatbots.functions.index', { chatbot: chatbot.slug }));
                },
                onError: (e) => console.error(e),
            });
        }
    };

    return (
        <ChatbotLayout botName={chatbot.name} botStatus={chatbot.status}>
            <div className="space-y-6 p-8">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => router.get(route('dashboard.chatbots.functions.index', { chatbot: chatbot.slug }))}
                        >
                            <ArrowLeft className="mr-2 h-4 w-4" />
                            Back
                        </Button>
                        <div>
                            <h1 className="text-3xl font-bold">{isEditing ? 'Edit Function' : 'New Function'}</h1>
                            <p className="text-muted-foreground">Write your custom TypeScript edge function</p>
                        </div>
                    </div>
                    <Button onClick={handleSave}>
                        <Save className="mr-2 h-4 w-4" />
                        Save
                    </Button>
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle>Function Details</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="space-y-2">
                            <Label>Function Name</Label>
                            <Input value={name} onChange={(e) => setName(e.target.value)} />
                        </div>
                        <div className="space-y-2">
                            <Label>Description</Label>
                            <Input value={description} onChange={(e) => setDescription(e.target.value)} />
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Function Code</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <Textarea className="min-h-[400px] font-mono" value={code} onChange={(e) => setCode(e.target.value)} />
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Env Variables</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {envVariables.map((env, index) => (
                            <div key={index} className="flex gap-2">
                                <Input placeholder="KEY" value={env.key} onChange={(e) => updateEnvVariable(index, 'key', e.target.value)} />
                                <Input
                                    placeholder="Value"
                                    type="password"
                                    value={env.value}
                                    onChange={(e) => updateEnvVariable(index, 'value', e.target.value)}
                                />
                                <Button variant="outline" size="icon" onClick={() => removeEnvVariable(index)}>
                                    <Trash2 className="h-4 w-4" />
                                </Button>
                            </div>
                        ))}

                        <Button variant="outline" onClick={addEnvVariable} className="w-full">
                            <Plus className="mr-2 h-4 w-4" />
                            Add Variable
                        </Button>
                    </CardContent>
                </Card>
            </div>
        </ChatbotLayout>
    );
}
