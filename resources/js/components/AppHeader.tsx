import { DropdownMenu, DropdownMenuContent, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Link } from '@inertiajs/react';
import { AlertCircle, Bell, HelpCircle, Lightbulb } from 'lucide-react';
import CustomButton from './CustomButton';
import IconButton from './IconButton';

const HeaderLine = () => {
    return <div className="ml-2 h-3 rotate-[18deg] border-l-2 border-input" />;
};

const AppHeader = ({ links }: { links: { name: string; href?: string }[] }) => {
    return (
        <div className="flex max-w-screen flex-row items-center justify-between overflow-hidden border-b border-input px-4 py-3">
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
                    </div>
                ))}
            </div>
            <div className="flex flex-row items-center gap-3">
                <div>
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <CustomButton variant="secondary" style={{ height: '30px' }}>
                                <span className="text-xs"> Feedback</span>
                            </CustomButton>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent side="bottom" className="mr-36 w-96 border-ring bg-input p-6">
                            <p className="text-sm font-medium text-white">What would you like to share?</p>
                            <div className="mt-4 flex items-center justify-center gap-5">
                                <div className="flex flex-col items-center rounded-lg border border-ring/60 p-4">
                                    <AlertCircle className="h-6 w-6 text-red-400" />
                                    <h1 className="text-center text-base font-semibold">
                                        Issue <br />
                                        <span>with your chatbot</span>
                                    </h1>
                                </div>
                                <div className="border border-ring">
                                    <Lightbulb className="h-6 w-6 text-yellow-400" />
                                    <h1>
                                        Idea <br />
                                        <span>to improve Creeper</span>
                                    </h1>
                                </div>
                            </div>
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>
                <div className="flex h-[30px] items-center rounded-lg border-2 border-ring bg-input">
                    <IconButton icon={HelpCircle} content="Help" handleClick={() => {}} />
                    <IconButton icon={Bell} content="Notifications" handleClick={() => {}} />
                </div>
                <div className="h-[30px] w-[30px]">
                    <img src="/assets/images/profile.png" alt="user-avatar" className="h-[30px] w-[30px] rounded-full" />
                </div>
            </div>
        </div>
    );
};

export default AppHeader;
