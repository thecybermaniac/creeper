import ChatbotLayout from '@/components/ChatbotLayout';

const ChatbotPage = ({ botName, botStatus }: { botName: string; botStatus: string }) => {
    return (
        <div>
            <ChatbotLayout botName={botName} botStatus={botStatus}>
                <h1>Chatbot Dashboard</h1>
            </ChatbotLayout>
        </div>
    );
};

export default ChatbotPage;
