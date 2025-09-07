import ChatbotLayout from '@/components/ChatbotLayout';
import APIKeys from '@/components/forms/settings/APIKeys';
import General from '@/components/forms/settings/General';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ChatbotModel } from '@/types';
import { Shield, Trash2 } from 'lucide-react';

const SettingsPage = ({ chatbot }: { chatbot: ChatbotModel }) => {
    return (
        <ChatbotLayout botName={chatbot.name} botStatus={chatbot.status}>
            <div className="mb-8 flex items-center justify-between">
                <div>
                    <h1 className="mb-2 text-3xl font-bold text-foreground">Bot Settings</h1>
                    <p className="text-muted-foreground">Configure your chatbot's behavior and security</p>
                </div>
            </div>

            <Tabs defaultValue="general" className="space-y-6">
                <TabsList>
                    <TabsTrigger value="general">General</TabsTrigger>
                    <TabsTrigger value="api">API Keys</TabsTrigger>
                    <TabsTrigger value="security">Security</TabsTrigger>
                    <TabsTrigger value="danger">Danger Zone</TabsTrigger>
                </TabsList>

                <TabsContent value="general" className="space-y-6">
                    <General chatbot={chatbot} />
                </TabsContent>

                <TabsContent value="api" className="space-y-6">
                    <APIKeys chatbot={chatbot} />
                </TabsContent>

                <TabsContent value="security" className="space-y-6">
                    <Card className="border-border bg-card">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Shield className="h-5 w-5" />
                                Security Settings
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <h3 className="font-medium text-foreground">Rate Limiting</h3>
                                    <p className="text-sm text-muted-foreground">Limit requests per minute</p>
                                </div>
                                <Switch defaultChecked />
                            </div>

                            <div>
                                <Label htmlFor="allowedDomains">Allowed Domains</Label>
                                <Input id="allowedDomains" placeholder="example.com, app.example.com" />
                            </div>

                            <div className="flex items-center justify-between">
                                <div>
                                    <h3 className="font-medium text-foreground">Conversation Logging</h3>
                                    <p className="text-sm text-muted-foreground">Store conversation history</p>
                                </div>
                                <Switch defaultChecked />
                            </div>

                            <div className="flex items-center justify-between">
                                <div>
                                    <h3 className="font-medium text-foreground">Data Encryption</h3>
                                    <p className="text-sm text-muted-foreground">Encrypt stored conversations</p>
                                </div>
                                <Switch defaultChecked />
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="danger" className="space-y-6">
                    <Card className="border-destructive bg-card">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2 text-destructive">
                                <Trash2 className="h-5 w-5" />
                                Danger Zone
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="rounded-lg border border-destructive/20 bg-destructive/10 p-4">
                                <h3 className="mb-2 font-medium text-foreground">Delete Chatbot</h3>
                                <p className="mb-4 text-sm text-muted-foreground">
                                    Once you delete a chatbot, there is no going back. This will permanently delete the chatbot and all its data.
                                </p>
                                <Button variant="destructive">
                                    <Trash2 className="mr-2 h-4 w-4" />
                                    Delete Chatbot
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>
        </ChatbotLayout>
    );
};

export default SettingsPage;
