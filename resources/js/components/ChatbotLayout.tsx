import React from 'react';
import AppHeader from './AppHeader';
import { AppSiderbar } from './AppSiderbar';

const ChatbotLayout = ({ children, botName, botStatus }: { children: React.ReactNode, botName: string, botStatus: string }) => {
    return (
        <div className="min-h-screen bg-background">
            <AppHeader links={[{ name: 'Chatbots', href: route("dashboard.chatbots") }, { name: botName }]} isChatbot botStatus={botStatus} />

            <div className="flex mt-14">
                <AppSiderbar />
                <main className="flex-1 ml-64 p-8">{children}</main>
            </div>
        </div>
    );
};

export default ChatbotLayout;
