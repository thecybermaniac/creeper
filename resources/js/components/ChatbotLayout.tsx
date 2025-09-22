import { Toaster } from '@/components/ui/sonner';
import React from 'react';
import AppHeader from './AppHeader';
import { AppSiderbar } from './AppSiderbar';

const ChatbotLayout = ({ children, botName, botStatus }: { children: React.ReactNode; botName: string; botStatus: string }) => {
    return (
        <div className="flex min-h-screen flex-col bg-input/40">
            {/* Header */}
            <AppHeader links={[{ name: 'Chatbots', href: route('dashboard.chatbots') }, { name: botName }]} isChatbot botStatus={botStatus} />

            {/* Content area */}
            <div className="flex flex-1 pt-14">
                <AppSiderbar />

                {/* Main content with background filling the rest */}
                <main className="ml-64 min-h-[calc(100dvh-56px)] flex-1 p-8">{children}</main>
            </div>

            <Toaster position="top-right" richColors />
        </div>
    );
};

export default ChatbotLayout;
