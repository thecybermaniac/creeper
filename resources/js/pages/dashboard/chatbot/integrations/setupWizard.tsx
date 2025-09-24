import AppHeader from '@/components/AppHeader';
import Discord from '@/components/setup/Discord';
import Gmail from '@/components/setup/Gmail';
import Slack from '@/components/setup/Slack';
import Telegram from '@/components/setup/Telegram';
import WhatsApp from '@/components/setup/WhatsApp';
import JavaScriptSnippet from '@/components/setup/Widget';
import { ChatbotModel } from '@/types';
import { usePage } from '@inertiajs/react';

const RenderSetUpWizard = ({ platform }: { platform: string }) => {
    switch (platform) {
        case 'slack':
            return <Slack />;
        case 'discord':
            return <Discord />;
        case 'gmail':
            return <Gmail />;
        case 'telegram':
            return <Telegram />;
        case 'js-snippet':
            return <JavaScriptSnippet />;
        case 'whatsapp':
            return <WhatsApp />;
        default:
            break;
    }
};

const IntegrationsSetup = ({ chatbot }: { chatbot: ChatbotModel }) => {
    const page = usePage();
    const platform = page.url.split('/')[5];

    return (
        <>
            <AppHeader links={[{ name: 'Chatbots' }, { name: chatbot.name }]} isChatbot botStatus={chatbot.status} />
            <div className="mx-auto flex h-screen max-w-[1200px] flex-col gap-5 py-28">
                <RenderSetUpWizard platform={platform} />
            </div>
        </>
    );
};

export default IntegrationsSetup;
