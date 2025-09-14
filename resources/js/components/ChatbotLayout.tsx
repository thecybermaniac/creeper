import { Toaster } from '@/components/ui/sonner';
import React from 'react';
import AppHeader from './AppHeader';
import { AppSiderbar } from './AppSiderbar';

const ChatbotLayout = ({ children, botName, botStatus }: { children: React.ReactNode; botName: string; botStatus: string }) => {
    return (
        <div className="min-h-screen bg-background">
            <AppHeader links={[{ name: 'Chatbots', href: route('dashboard.chatbots') }, { name: botName }]} isChatbot botStatus={botStatus} />

            <div className="flex pt-14">
                <AppSiderbar />
                <main className="ml-64 flex-1 p-8">{children}</main>
                <Toaster position="top-right" richColors />
            </div>
        </div>
    );
};

export default ChatbotLayout;
