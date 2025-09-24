import ChatbotLayout from '@/components/ChatbotLayout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ChatbotModel } from '@/types';
import { router } from '@inertiajs/react';
import { AlertCircle, CheckCircle, Clock, ExternalLink, Plus, Settings } from 'lucide-react';
import { SiDiscord, SiGmail, SiJavascript, SiSlack, SiTelegram, SiWhatsapp } from 'react-icons/si';

const integrations = [
    {
        name: 'Discord',
        slug: 'discord',
        description: 'Connect your chatbot to Discord messaging platform',
        icon: SiDiscord,
        status: 'connected',
        category: 'messaging',
        setupTime: '5 minutes',
        color: '#5865F2',
    },
    {
        name: 'Gmail Integration',
        slug: 'gmail',
        description: 'Handle email inquiries automatically',
        icon: SiGmail,
        status: 'connected',
        category: 'email',
        setupTime: '10 minutes',
        color: '#EA4335',
    },
    {
        name: 'JavaScript Code Snippet',
        slug: 'js-snippet',
        description: 'Embed chat widget on your website using a javascript snippet',
        icon: SiJavascript,
        status: 'available',
        category: 'web',
        setupTime: '2 minutes',
        color: '#F7DF1E',
    },
    {
        name: 'Slack',
        slug: 'slack',
        description: 'Conect your chabot to Slack',
        icon: SiSlack,
        status: 'available',
        category: 'messaging',
        setupTime: '3 minutes',
        color: '#FF3E00',
    },
    {
        name: 'Telegram',
        slug: 'telegram',
        description: 'Export as a Telegram bot',
        icon: SiTelegram,
        status: 'connected',
        category: 'messaging',
        setupTime: '5 minutes',
        color: '#0088CC',
    },
    {
        name: 'WhatsApp Business',
        slug: 'whatsapp',
        description: 'Connect your chatbot to WhatsApp Business API',
        icon: SiWhatsapp,
        status: 'connected',
        category: 'messaging',
        setupTime: '5 minutes',
        color: '#25D366',
    },
];

const getStatusIcon = (status: string) => {
    switch (status) {
        case 'connected':
            return <CheckCircle className="h-4 w-4 text-online" />;
        case 'pending':
            return <Clock className="h-4 w-4 text-training" />;
        case 'error':
            return <AlertCircle className="h-4 w-4 text-destructive" />;
        default:
            return <Plus className="h-4 w-4 text-muted-foreground" />;
    }
};

const getStatusText = (status: string) => {
    switch (status) {
        case 'connected':
            return 'Connected';
        case 'pending':
            return 'Pending';
        case 'error':
            return 'Error';
        default:
            return 'Available';
    }
};

const getCategoryColor = (category: string) => {
    switch (category) {
        case 'messaging':
            return 'bg-training/10 text-training';
        case 'web':
            return 'bg-online/10 text-online';
        case 'email':
            return 'bg-[#EA4335]/10 text-[#EA4335]';
        case 'framework':
            return 'bg-purple-500/10 text-purple-500';
        default:
            return 'bg-muted text-muted-foreground';
    }
};

const Integrations = ({ chatbot }: { chatbot: ChatbotModel }) => {
    return (
        <ChatbotLayout botName={chatbot.name} botStatus={chatbot.status}>
            <div className="mb-8 flex items-center justify-between">
                <div>
                    <h1 className="mb-2 text-3xl font-bold text-foreground">Integrations</h1>
                    <p className="text-muted-foreground">Connect your chatbot to platforms and frameworks</p>
                </div>
            </div>

            {/* Stats */}
            <div className="mb-8 grid grid-cols-1 gap-6 md:grid-cols-2">
                <Card className="border-ring bg-background">
                    <CardContent className="p-6">
                        <div className="flex items-center gap-4">
                            <div className="flex h-12 w-12 items-center justify-center rounded-lg">
                                <CheckCircle className="h-6 w-6 text-green-500" />
                            </div>
                            <div>
                                <p className="text-2xl font-bold text-foreground">2</p>
                                <p className="text-sm text-muted-foreground">Active</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card className="border-ring bg-background">
                    <CardContent className="p-6">
                        <div className="flex items-center gap-4">
                            <div className="flex h-12 w-12 items-center justify-center rounded-lg">
                                <Clock className="h-6 w-6 text-training" />
                            </div>
                            <div>
                                <p className="text-2xl font-bold text-foreground">1</p>
                                <p className="text-sm text-muted-foreground">Pending</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Integration Categories */}
            <>
                <h1 className="mx-1 mb-3 text-xl font-semibold text-white">Available Platforms</h1>
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 xl:grid-cols-3">
                    {integrations.map((integration, index) => {
                        const Icon = integration.icon;
                        return (
                            <Card
                                key={index}
                                className="hover:shadow-glow/20 group border-ring bg-background transition-all duration-300 hover:border-primary/20"
                            >
                                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                    <div className="flex items-center gap-3">
                                        <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-input/50">
                                            <Icon className="h-6 w-6" style={{ color: integration.color }} />
                                        </div>
                                        <div>
                                            <CardTitle className="text-lg font-semibold text-foreground">{integration.name}</CardTitle>
                                            <span className={`px-2 py-1 text-xs font-bold capitalize ${getCategoryColor(integration.category)}`}>
                                                {integration.category}
                                            </span>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-1">{getStatusIcon(integration.status)}</div>
                                </CardHeader>

                                <CardContent className="space-y-4">
                                    <p className="text-sm text-muted-foreground">{integration.description}</p>

                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                            {getStatusIcon(integration.status)}
                                            <span className="text-sm font-medium text-foreground">{getStatusText(integration.status)}</span>
                                        </div>
                                        <span className="text-xs text-muted-foreground">~{integration.setupTime}</span>
                                    </div>

                                    <div className="flex gap-2">
                                        {integration.status === 'connected' ? (
                                            <>
                                                <Button variant="outline" size="sm" className="flex-1">
                                                    <Settings className="h-3 w-3" />
                                                    Configure
                                                </Button>
                                                <Button variant="ghost" size="sm" className="flex-1">
                                                    <ExternalLink className="h-3 w-3" />
                                                    View
                                                </Button>
                                            </>
                                        ) : integration.status === 'pending' ? (
                                            <Button variant="outline" size="sm" className="w-full">
                                                <Clock className="h-3 w-3" />
                                                Complete Setup
                                            </Button>
                                        ) : (
                                            <Button
                                                size="sm"
                                                className="w-full"
                                                onClick={() =>
                                                    router.get(
                                                        route(`dashboard.chatbots.integrations.setup`, {
                                                            chatbot: chatbot.slug,
                                                            platform: integration.slug,
                                                        }),
                                                    )
                                                }
                                            >
                                                <Plus className="h-3 w-3" />
                                                Connect
                                            </Button>
                                        )}
                                    </div>
                                </CardContent>
                            </Card>
                        );
                    })}
                </div>
            </>

            {/* Quick Setup Guide */}
            <Card className="mt-8 border-ring bg-background">
                <CardHeader>
                    <CardTitle>Quick Setup Guide</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                        <div className="text-center">
                            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                                <span className="font-bold text-primary">1</span>
                            </div>
                            <h3 className="mb-2 font-medium text-foreground">Choose Integration</h3>
                            <p className="text-sm text-muted-foreground">Select the platform you want to connect</p>
                        </div>

                        <div className="text-center">
                            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                                <span className="font-bold text-primary">2</span>
                            </div>
                            <h3 className="mb-2 font-medium text-foreground">Configure Settings</h3>
                            <p className="text-sm text-muted-foreground">Follow the setup wizard for your chosen platform</p>
                        </div>

                        <div className="text-center">
                            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                                <span className="font-bold text-primary">3</span>
                            </div>
                            <h3 className="mb-2 font-medium text-foreground">Test & Deploy</h3>
                            <p className="text-sm text-muted-foreground">Test the integration and go live</p>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </ChatbotLayout>
    );
};

export default Integrations;
