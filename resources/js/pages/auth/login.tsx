import AuthLayout from '@/components/AuthLayout';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, router } from '@inertiajs/react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

import CustomButton from '@/components/CustomButton';
import CustomInput, { FormFieldType } from '@/components/CustomInput';
import { Form } from '@/components/ui/form';
import AuthDivider from '@/components/utilities/AuthDivider';
import { GithubIcon, Lock } from 'lucide-react';
import { useState } from 'react';

const formSchema = z.object({
    email: z.email({ message: 'Invalid email address' }).max(100, { message: 'Email must be at most 100 characters long' }),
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

const Login = ({ canResetPassword }: { canResetPassword: boolean }) => {
    const [isLoading, setIsLoading] = useState(false);
    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            email: '',
            password: '',
        },
    });

    function onSubmit(values: z.infer<typeof formSchema>) {
        setIsLoading(true);
        try {
            router.post(route('login'), values, {
                onSuccess: () => {
                    router.visit(route('dashboard')); // SPA redirect
                },
                onFinish: () => setIsLoading(false),
            });
        } catch (error) {
            console.log(error);
        }
    }
    return (
        <AuthLayout>
            <div className="space-y-2">
                <h1 className="font-sans text-3xl font-bold">Access Your Account</h1>
                <p className="font-semibold text-muted">
                    Don't have an account?{' '}
                    <Link href="/register" className="underline">
                        Sign Up
                    </Link>
                </p>
            </div>
            <div className="form-container">
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                        <CustomInput fieldType={FormFieldType.INPUT} formControl={form.control} name="email" placeholder="Email Address" />
                        {canResetPassword && (
                            <div className="text-end text-base text-foreground">
                                <Link href="/forgot-password" className="hover:underline">
                                    Forgotten Password?
                                </Link>
                            </div>
                        )}

                        <CustomInput fieldType={FormFieldType.INPUT} formControl={form.control} name="password" placeholder="Password" secured />
                        <CustomButton type="submit" loading={isLoading}>
                            Sign In
                        </CustomButton>
                        <AuthDivider />
                        <CustomButton type="button" variant="secondary" icon={<GithubIcon className="scale-[1.5]" />} iconPosition="left">
                            Continue with GitHub
                        </CustomButton>
                        <CustomButton
                            type="button"
                            variant="secondary"
                            icon={<Lock className="scale-[1.5]" />}
                            iconPosition="left"
                            style={{ background: '#101319' }}
                        >
                            Continue with SSO
                        </CustomButton>
                        <p className="text-center text-sm text-muted">
                            By clicking the “Sign In” button, you agree to Creeper's{' '}
                            <Link href="/terms" className="underline">
                                Terms of Service
                            </Link>{' '}
                            and{' '}
                            <Link href="/privacy" className="underline">
                                Privacy Policy
                            </Link>
                            , and to receive periodic emails from Creeper.
                        </p>
                    </form>
                </Form>
            </div>
        </AuthLayout>
    );
};

export default Login;
