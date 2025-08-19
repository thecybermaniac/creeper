import CustomButton from '@/components/CustomButton';
import CustomInput from '@/components/CustomInput';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Form } from '@/components/ui/form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, router } from '@inertiajs/react';
import { Lock } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import z from 'zod';

const formSchema = z.object({
    email: z.email({ message: 'Invalid email address' }).max(100, { message: 'Email must be at most 100 characters long' }),
});

const ForgottenPassword = ({ status }: { status: string }) => {
    const [isLoading, setIsLoading] = useState(false);
    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            email: '',
        },
    });

    function onSubmit(values: z.infer<typeof formSchema>) {
        setIsLoading(true);
        try {
            router.post(route('password.email'), values, {
                onSuccess: () => {
                    // ✅ update URL after successful POST
                    window.history.replaceState({}, '', `${window.location.pathname}?status=password-reset-successful`);
                },
                onFinish: () => setIsLoading(false),
                onError: (error) => {
                    setIsLoading(false);
                    console.log(error);
                },
            });
        } catch (error) {
            console.log(error);
        }
    }
    return (
        <>
            {!status && (
                <div className="px-[10%]">
                    <div className="mx-auto my-auto flex h-screen w-full max-w-[600px] flex-col items-center justify-center">
                        <Link href="/">
                            <img src="/assets/icons/logo-full.png" alt="logo" />
                        </Link>
                        <div className="form-container">
                            <h1 className="text-center text-lg font-semibold text-muted">Forgot your password? Request for a new one below.</h1>
                            <Form {...form}>
                                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                                    <CustomInput formControl={form.control} name="email" placeholder="Email Address" />
                                    <CustomButton type="submit" loading={isLoading}>
                                        Reset Password
                                    </CustomButton>
                                </form>
                                <p className="text-center font-semibold text-muted">
                                    Or, you can try to,{' '}
                                    <Link href="/login" className="underline">
                                        Sign In
                                    </Link>
                                </p>
                            </Form>
                        </div>
                    </div>
                </div>
            )}
            {status && (
                <div className="px-[10%]">
                    <div className="mx-auto my-auto flex h-screen w-full max-w-[600px] flex-col items-center justify-center">
                        <Link href="/">
                            <img src="/assets/icons/logo-full.png" alt="logo" />
                        </Link>
                        <Card className="mt-10 w-full border-2 border-ring">
                            <CardHeader className="flex flex-col items-center gap-4">
                                <Lock color="#4e4e4e" size={50} />
                                <h1 className="text-center text-3xl font-bold">Reset Password</h1>
                            </CardHeader>
                            <CardContent>
                                <p className="text-center">
                                    It's unfortunate you forgot your Creeper account password. We have however sent a new password reset link to your
                                    email. Didn't recieve it? Request for a{' '}
                                    <span
                                        className="cursor-pointer p-0 text-base text-primary hover:underline"
                                        onClick={() => onSubmit(form.getValues())}
                                    >
                                        resend.
                                    </span>
                                </p>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            )}
        </>
    );
};

export default ForgottenPassword;
