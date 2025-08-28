import AppHeader from '@/components/AppHeader';
import ChatbotCard from '@/components/ChatbotCard';
import CustomButton from '@/components/CustomButton';
import { Input } from '@/components/ui/input';
import { router } from '@inertiajs/react';
import { PlusIcon, Search } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';

const Chatbots = ({ chatbots, hasMore }: { chatbots: any[]; hasMore: boolean }) => {
    const [search, setSearch] = useState('');
    const [allChatbots, setAllChatbots] = useState<any[]>(chatbots);
    const [loadingAll, setLoadingAll] = useState(false);

    // Pagination state
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 3;

    useEffect(() => {
        // Background fill from Redis
        setLoadingAll(true);
        fetch('/api/chatbots/all')
            .then((r) => r.json())
            .then((payload) => {
                // De-duplicate by id in case initial overlap
                const byId = new Map<number, any>();
                [...allChatbots, ...payload.chatbots].forEach((c) => byId.set(c.id, c));
                setAllChatbots(Array.from(byId.values()));
            })
            .finally(() => setLoadingAll(false));
    }, []); // once

    const displayed = useMemo(() => {
        const q = search.trim().toLowerCase();
        if (!q) return allChatbots;
        return allChatbots.filter((bot) =>
            String(bot.name ?? '')
                .toLowerCase()
                .includes(q),
        );
    }, [search, allChatbots]);

    // Paginate results
    const totalPages = Math.ceil(displayed.length / itemsPerPage);
    const startIndex = (currentPage - 1) * itemsPerPage;
    const paginated = displayed.slice(startIndex, startIndex + itemsPerPage);

    return (
        <>
            <AppHeader links={[{ name: 'Chatbots' }]} />
            <div className="mx-auto mt-10 flex max-w-[1200px] flex-col gap-5">
                <div className="flex w-full items-center justify-between">
                    <h1 className="text-3xl font-bold">Your Chatbots</h1>
                    <div>
                        <CustomButton icon={PlusIcon} style={{ height: '40px' }} onClick={() => router.get(route('dashboard.chatbots.create'))}>
                            New
                        </CustomButton>
                    </div>
                </div>

                <div className="relative">
                    <Search className="absolute top-3.5 left-4 text-input-text" size={20} />
                    <Input
                        placeholder="Search chatbots..."
                        className="h-12 border-2 border-ring px-12 placeholder:text-input-text"
                        value={search}
                        onChange={(e) => {
                            setSearch(e.target.value);
                            setCurrentPage(1); // reset page on new search
                        }}
                    />
                </div>

                {loadingAll && <div className="text-sm text-muted-foreground">Loading more from cache…</div>}

                <div className="mt-8">
                    {paginated.length === 0 ? (
                        <div className="py-10 text-center text-gray-500">No chatbots found.</div>
                    ) : (
                        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 xl:grid-cols-3">
                            {paginated.map((bot) => (
                                <ChatbotCard key={bot.id} bot={bot} />
                            ))}
                        </div>
                    )}
                </div>

                {/* Pagination controls */}
                {totalPages > 1 && (
                    <div className="mt-6 flex justify-start gap-2">
                        <button
                            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                            disabled={currentPage === 1}
                            className="cursor-pointer px-2 text-sm font-semibold disabled:cursor-default disabled:opacity-50"
                        >
                            Prev
                        </button>

                        {[...Array(totalPages)].map((_, i) => (
                            <button
                                key={i}
                                onClick={() => setCurrentPage(i + 1)}
                                className={`rounded px-3 py-1 text-sm font-semibold ${currentPage === i + 1 ? 'cursor-default bg-input font-bold' : 'cursor-pointer'}`}
                            >
                                {i + 1}
                            </button>
                        ))}

                        <button
                            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                            disabled={currentPage === totalPages}
                            className="cursor-pointer px-2 text-sm font-semibold disabled:cursor-default disabled:opacity-50"
                        >
                            Next
                        </button>
                    </div>
                )}
            </div>
        </>
    );
};

export default Chatbots;
