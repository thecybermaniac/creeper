import AppHeader from '@/components/AppHeader';
import ChatbotCard from '@/components/ChatbotCard';
import CustomButton from '@/components/CustomButton';
import { Input } from '@/components/ui/input';
import { router } from '@inertiajs/react';
import { PlusIcon, Search } from 'lucide-react';
import { useState } from 'react';

const Chatbots = ({ chatbots, filters }: { chatbots: any[]; filters: any }) => {
    const [search, setSearch] = useState(filters?.search || '');

    return (
        <>
            <AppHeader links={[{ name: 'Chatbots' }]} />
            <div className="mx-auto mt-10 flex max-w-[1200px] flex-col gap-5">
                <div className="flex w-full items-center justify-between">
                    <h1 className="text-3xl font-bold">Your Chatbots</h1>
                    <div>
                        <CustomButton
                            icon={PlusIcon}
                            style={{ height: '40px' }}
                            onClick={() => router.get(route('dashboard.organizations.create'))}
                        >
                            New
                        </CustomButton>
                    </div>
                </div>
                <form
                    onSubmit={(e) => {
                        e.preventDefault();
                        router.get(route('dashboard.organizations'), { search }, { preserveState: true });
                    }}
                >
                    <div className="relative">
                        <Search className="absolute top-3.5 left-4 text-input-text" size={20} />
                        <Input
                            placeholder="Search chatbots..."
                            className="h-12 border-2 border-ring px-12 placeholder:text-input-text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>
                </form>
                <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2 xl:grid-cols-3">
                    {chatbots.map((bot) => {
                        return <ChatbotCard key={bot.id} bot={bot} />;
                    })}
                </div>
            </div>
        </>
    );
};

export default Chatbots;
