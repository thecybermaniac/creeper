import { formatRelativeTime, getStatusText } from '@/lib/utils';
import { Link, router } from '@inertiajs/react';
import { Clock, MoreVertical, Settings } from 'lucide-react';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';

const ChatbotCard = ({ bot }: { bot: any }) => {
    return (
        <Card key={bot.id} className="hover:shadow-glow/20 group border-ring bg-input/30 transition-all duration-300 hover:border-primary/20">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <div className="flex items-center gap-3">
                    <img src={bot.avatar_url ? bot.avatar_url : '/assets/images/avatar.png'} alt="bot profile" className="h-10 w-10 rounded-full" />
                    <CardTitle className="text-lg font-semibold text-foreground">{bot.name}</CardTitle>
                </div>

                <Button variant="ghost" size="sm">
                    <MoreVertical className="h-4 w-4" />
                </Button>
            </CardHeader>

            <CardContent className="space-y-4">
                {/* Status */}
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <div
                            className={`h-2 w-2 animate-pulse rounded-full ${
                                bot.status === 'online' ? 'bg-online' : bot.status === 'training' ? 'bg-training' : 'bg-draft'
                            }`}
                        />
                        <span className="text-sm font-medium text-foreground">{getStatusText(bot.status)}</span>
                    </div>
                    <Badge variant="secondary" className="bg-ring text-xs font-bold capitalize">
                        {bot.visibility}
                    </Badge>
                </div>

                {/* Metrics */}
                <div className="flex items-center justify-between gap-4">
                    <div>
                        <p className="text-lg font-bold text-foreground">{bot.conversations_count ? bot.conversations_count.toLocaleString() : 0}</p>
                        <p className="text-sm font-medium text-muted">Conversations</p>
                    </div>
                    <div>
                        <p className="flex items-center gap-1 text-sm font-bold text-foreground capitalize">
                            <Clock className="h-3 w-3" />
                            {bot.last_trained_at ? formatRelativeTime(bot.last_trained_at) : 'N/A'}
                        </p>
                        <p className="text-sm font-medium text-muted">Last trained</p>
                    </div>
                </div>

                {/* Integrations */}
                <div>
                    <p className="mb-2 text-sm font-medium text-muted">Integrations</p>
                    <div className="flex flex-wrap gap-1">
                        {bot.platforms ? (
                            bot.platforms.map((platform: any) => (
                                <Badge key={platform} variant="outline" className="text-xs">
                                    {platform}
                                </Badge>
                            ))
                        ) : (
                            <Badge variant="outline" className="border-ring text-xs">
                                None
                            </Badge>
                        )}
                    </div>
                </div>

                {/* Actions */}
                <div className="flex gap-2 pt-2">
                    <Button
                        variant="outline"
                        size="sm"
                        className="flex-1"
                        asChild
                        onClick={() => router.get(route('dashboard.organizations.edit', bot.id))}
                    >
                        <Button onClick={() => router.get(route("dashboard.chatbots.show", { chatbot: bot.slug }))}>
                            <Settings className="h-3 w-3" />
                            Manage
                        </Button>
                    </Button>
                </div>
            </CardContent>
        </Card>
    );
};

export default ChatbotCard;
