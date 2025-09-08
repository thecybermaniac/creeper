import ChatbotLayout from '@/components/ChatbotLayout';
import APIKeys from '@/components/forms/settings/APIKeys';
import DangerZone from '@/components/forms/settings/DangerZone';
import General from '@/components/forms/settings/General';
import Security from '@/components/forms/settings/Security';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ChatbotModel } from '@/types';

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
                    <Security chatbot={chatbot} />
                </TabsContent>

                <TabsContent value="danger" className="space-y-6">
                    <DangerZone chatbot={chatbot} />
                </TabsContent>
            </Tabs>
        </ChatbotLayout>
    );
};

export default SettingsPage;
