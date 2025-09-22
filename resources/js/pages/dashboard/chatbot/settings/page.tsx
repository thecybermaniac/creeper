import { useEffect, useState } from 'react';
import ChatbotLayout from '@/components/ChatbotLayout';
import APIKeys from '@/components/forms/settings/APIKeys';
import DangerZone from '@/components/forms/settings/DangerZone';
import General from '@/components/forms/settings/General';
import Security from '@/components/forms/settings/Security';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ChatbotModel } from '@/types';

const SettingsPage = ({ chatbot }: { chatbot: ChatbotModel }) => {
  // default initial state avoids using window during SSR/hydration
  const [tab, setTab] = useState<string>('general');

  useEffect(() => {
    // runs only on client
    const params = new URLSearchParams(window.location.search);
    const current = params.get('tab');

    if (!current) {
      // if missing, append default without adding a history entry
      params.set('tab', 'general');
      const newUrl = `${window.location.pathname}?${params.toString()}`;
      window.history.replaceState(null, '', newUrl);
      setTab('general');
    } else {
      // if present, sync state to URL
      setTab(current);
    }

    // keep tab in sync with browser back/forward
    const onPopState = () => {
      const p = new URLSearchParams(window.location.search);
      setTab(p.get('tab') ?? 'general');
    };

    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const handleTabChange = (value: string) => {
    setTab(value);

    // preserve other query params and set tab
    const params = new URLSearchParams(window.location.search);
    params.set('tab', value);
    const newUrl = `${window.location.pathname}?${params.toString()}`;

    // use pushState so tab switches create history entries (back button cycles tabs)
    window.history.pushState(null, '', newUrl);
  };

  return (
    <ChatbotLayout botName={chatbot.name} botStatus={chatbot.status}>
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="mb-2 text-3xl font-bold text-foreground">Bot Settings</h1>
          <p className="text-muted-foreground">Configure your chatbot&apos;s behavior and security</p>
        </div>
      </div>

      <Tabs value={tab} onValueChange={handleTabChange} className="space-y-6">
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
