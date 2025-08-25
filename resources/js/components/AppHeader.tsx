import { Link } from '@inertiajs/react';
import { Bell, HelpCircle } from 'lucide-react';
import CustomButton from './CustomButton';
import IconButton from './IconButton';

const HeaderLine = () => {
    return <div className="h-6 rotate-[18deg] border-l-2 border-ring" />;
};

const AppHeader = () => {
    return (
        <div className="flex max-w-screen flex-row items-center justify-between overflow-hidden border-b border-ring px-6 py-4">
            <div className="flex items-center gap-2">
                <Link href="/">
                    <img src="/assets/icons/logo-full.png" alt="logo" className="h-10 w-10" />
                </Link>
                <div className="flex items-center gap-4">
                    <HeaderLine />
                    <h1 className="text-lg font-semibold">Organizations</h1>
                </div>
            </div>
            <div className="flex flex-row items-center gap-5">
                <div>
                    <CustomButton variant="secondary" style={{ height: '40px' }}>
                        Feedback
                    </CustomButton>
                </div>
                <div className="flex h-10 items-center rounded-lg border-2 border-ring bg-input">
                    <IconButton icon={HelpCircle} content="Help" handleClick={() => {}} />
                    <IconButton icon={Bell} content="Notifications" handleClick={() => {}} />
                </div>
                <div className='w-10 h-10'>
                    <img src="/assets/images/profile.png" alt="user-avatar" className='w-10 h-10 rounded-full' />
                </div>
            </div>
        </div>
    );
};

export default AppHeader;
