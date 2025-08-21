// Components
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Link, router } from '@inertiajs/react';
import { CheckCircle } from 'lucide-react';
import { useEffect, useState } from 'react';

export default function SubscriptionSuccess() {
    const [searchParam, setSearchParam] = useState({
        plan: '',
        status: '',
    });

    useEffect(() => {
        const params = new URLSearchParams(window.location.search);
        setSearchParam({
            plan: params.get('plan')!,
            status: params.get('status')!,
        });

        setTimeout(() => {
            router.get(route('dashboard'));
        }, 4000);
    }, []);

    return (
        <div className="px-[10%]">
            <div className="mx-auto my-auto flex h-screen w-full max-w-[600px] flex-col items-center justify-center">
                <Link href="/">
                    <img src="/assets/icons/logo-full.png" alt="logo" />
                </Link>
                <Card className="mt-10 w-full border-2 border-ring">
                    <CardHeader className="flex flex-col items-center gap-4">
                        <CheckCircle className="text-green-500" size={50} />
                        <h1 className="text-center text-3xl font-bold capitalize">Subscription {searchParam.status}</h1>
                    </CardHeader>
                    <CardContent>
                        <p className="text-center">
                            You have successful subscribed to Creeper's {searchParam.plan.split('-')[0]} plan. You will be redirected shortly to
                            continue account setup.
                        </p>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
