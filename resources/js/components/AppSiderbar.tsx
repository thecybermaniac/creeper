import { cn } from '@/lib/utils';
import { Link, usePage } from '@inertiajs/react';
import { BarChart3, Bot, Brush, ChartBar, ChevronRight, Database, LayoutDashboard, MessageSquare, Puzzle, Settings, Zap } from 'lucide-react';

export const AppSiderbar = () => {
    const location = usePage();
    const bot = location.url.split('/')[3];

    const chatbotMenuItems = [
        { title: 'Overview', href: `/dashboard/chatbots/${bot}`, icon: LayoutDashboard },
        { title: 'Builder', href: `/dashboard/chatbots/${bot}/builder`, icon: Bot },
        { title: 'Training', href: `/dashboard/chatbots/${bot}/training`, icon: Database },
        { title: 'Functions', href: `/dashboard/chatbots/${bot}/functions`, icon: Zap },
        { title: 'Customization', href: `/dashboard/chatbots/${bot}/customization`, icon: Brush },
        { title: 'Integrations', href: `/dashboard/chatbots/${bot}/integrations`, icon: Puzzle },
        { title: 'Conversations', href: `/dashboard/chatbots/${bot}/conversations`, icon: MessageSquare },
        { title: 'Analytics', href: `/dashboard/chatbots/${bot}/analytics`, icon: ChartBar },
        { title: 'Settings', href: `/dashboard/chatbots/${bot}/settings${window.location.search}`, icon: Settings },
    ];

    return (
        <div className="fixed z-10 flex h-screen w-64 flex-col border-r border-input bg-background">
            <nav className="flex-1 p-4">
                <ul className="space-y-2">
                    {chatbotMenuItems.map((item) => {
                        const currentPath = location.url.split('?')[0];
                        const cleanCurrent = currentPath.replace(/\/$/, '');

                        const itemPath = item.href.split('?')[0];
                        const cleanItem = itemPath.replace(/\/$/, '');

                        const isActive = cleanCurrent === cleanItem;
                        const Icon = item.icon;

                        return (
                            <li key={item.href}>
                                <Link
                                    href={item.href}
                                    className={cn(
                                        'group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-200',
                                        isActive
                                            ? 'border border-primary/20 bg-primary/10 text-primary'
                                            : 'text-muted-foreground hover:bg-input/50 hover:text-foreground',
                                    )}
                                >
                                    <Icon className="h-4 w-4" />
                                    <span className="flex-1">{item.title}</span>
                                    {isActive && <ChevronRight className="h-4 w-4 text-primary" />}
                                </Link>
                            </li>
                        );
                    })}
                </ul>
            </nav>
        </div>
    );
};
