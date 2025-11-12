import ChatbotLayout from '@/components/ChatbotLayout';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ChatbotModel } from '@/types';
import { router } from '@inertiajs/react';
import { FileCode, Play, Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';

interface EdgeFunction {
    id: string;
    name: string;
    description?: string;
    code: string;
    status: 'active' | 'inactive';
    lastDeployed?: string;
}

export default function Functions({ chatbot, functions }: { chatbot: ChatbotModel; functions: EdgeFunction[] }) {
    const handleDeploy = async (functionId: string | number) => {
        const normalizedId = Number(functionId);
        const selectedFunction = functions.find((f) => Number(f.id) === normalizedId);

        if (!selectedFunction) {
            toast.error('Please save the function before deploying.');
            return;
        }

        toast.loading('Deploying function…');

        router.post(
            route('dashboard.chatbots.functions.deploy', {
                chatbot: chatbot.slug,
                function: selectedFunction.id,
            }),
            {},
            {
                preserveScroll: true,
                onSuccess: () => {
                    toast.dismiss();
                    toast.success('Function deployed successfully!');
                },
                onError: () => {
                    toast.dismiss();
                    toast.error('Deployment failed');
                },
            },
        );
    };

    return (
        <ChatbotLayout botName={chatbot.name} botStatus={chatbot.status}>
            <div className="p-8">
                <div className="mb-6 flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold text-foreground">Edge Functions</h1>
                        <p className="mt-1 text-muted-foreground">Create and manage custom TypeScript functions</p>
                    </div>
                    <Button onClick={() => router.get(route('dashboard.chatbots.functions.editor', { chatbot: chatbot.slug }))}>
                        <Plus className="mr-2 h-4 w-4" />
                        New Function
                    </Button>
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle>Functions</CardTitle>
                        <CardDescription>All your custom edge functions in one place</CardDescription>
                    </CardHeader>
                    <CardContent>
                        {functions.length === 0 ? (
                            <div className="py-12 text-center">
                                <FileCode className="mx-auto mb-4 h-12 w-12 text-muted-foreground" />
                                <p className="mb-4 text-muted-foreground">No functions yet</p>
                                <Button onClick={() => router.get(route('dashboard.chatbots.functions.editor', { chatbot: chatbot.slug }))}>
                                    <Plus className="mr-2 h-4 w-4" />
                                    Create your first function
                                </Button>
                            </div>
                        ) : (
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Name</TableHead>
                                        <TableHead>Description</TableHead>
                                        <TableHead>Status</TableHead>
                                        <TableHead>Last Deployed</TableHead>
                                        <TableHead className="text-right">Actions</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {functions.map((func) => (
                                        <TableRow key={func.id}>
                                            <TableCell className="font-medium">
                                                <div className="flex items-center gap-2">
                                                    <FileCode className="h-4 w-4 text-muted-foreground" />
                                                    {func.name}
                                                </div>
                                            </TableCell>
                                            <TableCell className="text-muted-foreground">{func.description || '-'}</TableCell>
                                            <TableCell>
                                                <Badge variant={func.deployment_status === 'active' ? 'default' : 'destructive'}>
                                                    {func.deployment_status}
                                                </Badge>
                                            </TableCell>
                                            <TableCell className="text-muted-foreground">{func.lastDeployed || 'Never'}</TableCell>
                                            <TableCell className="text-right">
                                                <div className="flex justify-end gap-2">
                                                    <Button
                                                        variant="outline"
                                                        size="sm"
                                                        onClick={() =>
                                                            router.get(
                                                                route('dashboard.chatbots.functions.editor', {
                                                                    chatbot: chatbot.slug,
                                                                    function: func.id,
                                                                }),
                                                            )
                                                        }
                                                    >
                                                        Edit
                                                    </Button>
                                                    <Button variant="outline" size="sm" onClick={() => handleDeploy(func.id)}>
                                                        <Play className="mr-1 h-4 w-4" />
                                                        Deploy
                                                    </Button>
                                                    <Button variant="outline" size="sm" onClick={() => {}}>
                                                        <Trash2 className="h-4 w-4" />
                                                    </Button>
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        )}
                    </CardContent>
                </Card>
            </div>
        </ChatbotLayout>
    );
}
