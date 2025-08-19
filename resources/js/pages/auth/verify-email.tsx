// Components
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Link, useForm } from '@inertiajs/react';
import { Mail } from 'lucide-react';
import { FormEventHandler, useEffect, useState } from 'react';

export default function VerifyEmail({ status }: { status?: string }) {
    const { post, processing } = useForm({});
    const [localStatus, setLocalStatus] = useState(status);

    const submit: FormEventHandler = (e) => {
        e.preventDefault();

        post(route('verification.send'));
    };

    useEffect(() => {
        if (status) {
            setLocalStatus(status);

            const timer = setTimeout(() => {
                setLocalStatus('');
            }, 5000);

            return () => clearTimeout(timer);
        }
    }, [status]);

    return (
        <div className="px-[10%]">
            <div className="mx-auto my-auto flex h-screen w-full max-w-[600px] flex-col items-center justify-center">
                <Link href="/">
                    <img src="/assets/icons/logo-full.png" alt="logo" />
                </Link>
                <Card className="mt-10 w-full border-2 border-ring">
                    <CardHeader className="flex flex-col items-center gap-4">
                        <Mail color="#4e4e4e" size={50} />
                        <h1 className="text-center text-3xl font-bold">Verify Email</h1>
                    </CardHeader>
                    <CardContent>
                        {localStatus && (
                            <div className="m-auto mb-4 w-fit rounded-lg bg-input/50 p-4 text-center">
                                A new account verification email has been send successfully. Please check your inbox and follow the link to continue.
                            </div>
                        )}
                        <p className="text-center">
                            Your Creeper account has been created successfully. Verify the validity of your email by following the instructions sent
                            to your email inbox. Didn't recieve it? Request for a{' '}
                            <span className="cursor-pointer p-0 text-base text-primary hover:underline" onClick={submit}>
                                resend.
                            </span>
                        </p>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
