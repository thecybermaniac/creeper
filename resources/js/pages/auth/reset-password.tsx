import CustomButton from '@/components/CustomButton';
import CustomInput from '@/components/CustomInput';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Form } from '@/components/ui/form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, router } from '@inertiajs/react';
import { LockOpen } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import z from 'zod';

const formSchema = z.object({
    password: z
        .string({
            message: 'Password is required',
        })
        .min(8, {
            message: 'Password must be at least 8 characters.',
        })
        .max(100, {
            message: 'Password must be at most 100 characters.',
        })
        .regex(/[A-Z]/, {
            message: 'Password must contain at least one uppercase letter.',
        })
        .regex(/[a-z]/, {
            message: 'Password must contain at least one lowercase letter.',
        })
        .regex(/[0-9]/, {
            message: 'Password must contain at least one number.',
        }),
});

const ResetPassword = ({ token, email, status }: { token: string; email: string; status: string }) => {
    const [isLoading, setIsLoading] = useState(false);
    const [passwordResetSuccess, setPasswordResetSuccess] = useState(false);
    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            password: '',
        },
    });

    function onSubmit(values: z.infer<typeof formSchema>) {
        setIsLoading(true);
        try {
            router.post(
                route('password.store'),
                {
                    token,
                    email,
                    password: values.password,
                },
                {
                    onSuccess: () => {
                        setPasswordResetSuccess(true);
                        setTimeout(() => {
                            router.visit(route('login'), { method: 'get', replace: true });
                        }, 4000);
                    },
                    onFinish: () => setIsLoading(false),
                    onError: (error) => {
                        setIsLoading(false);
                        console.log(error);
                    },
                },
            );
        } catch (error) {
            console.log(error);
        }
    }
    return (
        <>
            {!passwordResetSuccess && (
                <div className="px-[10%]">
                    <div className="mx-auto my-auto flex h-screen w-full max-w-[600px] flex-col items-center justify-center">
                        <Link href="/">
                            <img src="/assets/icons/logo-full.png" alt="logo" />
                        </Link>
                        <div className="form-container">
                            <h1 className="text-center text-lg font-semibold text-muted">
                                Now, create a new password. Please use something you can rememeber or write your password down somewhere.
                            </h1>
                            <Form {...form}>
                                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                                    <CustomInput formControl={form.control} name="password" placeholder="New Password" secured />
                                    <CustomButton type="submit" loading={isLoading}>
                                        Create Password
                                    </CustomButton>
                                </form>
                            </Form>
                        </div>
                    </div>
                </div>
            )}
            {passwordResetSuccess && (
                <div className="px-[10%]">
                    <div className="mx-auto my-auto flex h-screen w-full max-w-[600px] flex-col items-center justify-center">
                        <Link href="/">
                            <img src="/assets/icons/logo-full.png" alt="logo" />
                        </Link>
                        <Card className="mt-10 w-full border-2 border-ring">
                            <CardHeader className="flex flex-col items-center gap-4">
                                <LockOpen color="#4e4e4e" size={50} />
                                <h1 className="text-center text-3xl font-bold">Password Reset!</h1>
                            </CardHeader>
                            <CardContent>
                                <p className="text-center">
                                    You have successful reset your password and can now use it to login. You will be redirected to the login page
                                    shortly.
                                </p>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            )}
        </>
    );
};

export default ResetPassword;
