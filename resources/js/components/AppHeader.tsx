import { Link } from '@inertiajs/react';
import { Inbox, BookOpen, HelpCircle, User } from 'lucide-react';
import { Badge } from './ui/badge';
import { Button } from './ui/button';

const HeaderLine = () => {
    return <div className="ml-2 h-3 rotate-[18deg] border-l-2 border-input" />;
};

const AppHeader = ({ links, isChatbot, botStatus }: { links: { name: string; href?: string }[]; isChatbot?: boolean; botStatus?: string }) => {
    return (
        <div className="flex fixed z-20 bg-background left-0 right-0 top-0 max-w-screen flex-row items-center justify-between overflow-hidden border-b border-input px-4 py-3">
            <div className="flex items-center gap-2">
                <Link href="/">
                    <img src="/assets/icons/logo-full.png" alt="logo" className="h-8 w-8" />
                </Link>
                {links.map((link, index) => (
                    <div className="flex items-center gap-4" key={index}>
                        <HeaderLine />
                        {link.href ? (
                            <Link href={link.href}>
                                <h1 className="text-base font-semibold">{link.name}</h1>
                            </Link>
                        ) : (
                            <h1 className="text-base font-semibold text-muted">{link.name}</h1>
                        )}
                        {isChatbot && index === links.length - 1 && (
                            <>
                                <HeaderLine />
                                <Badge variant="outline" className="rounded-full border-2 border-draft bg-draft/20 font-bold text-draft capitalize">
                                    {botStatus}
                                </Badge>
                            </>
                        )}
                    </div>
                ))}
            </div>
            <div className="flex items-center gap-3">
                <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-foreground">
                    <BookOpen className="h-4 w-4" />
                    Docs
                </Button>

                <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-foreground">
                    <HelpCircle className="h-4 w-4" />
                    Help
                </Button>

                <div className="h-6 w-px bg-input" />

                <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-foreground">
                    <Inbox className="h-4 w-4" />
                </Button>

                <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-foreground">
                    <User className="h-4 w-4" />
                </Button>
            </div>
        </div>
    );
};

export default AppHeader;
