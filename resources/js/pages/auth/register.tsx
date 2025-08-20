import AuthLayout from '@/components/AuthLayout';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, router } from '@inertiajs/react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

import CustomButton from '@/components/CustomButton';
import CustomInput, { FormFieldType } from '@/components/CustomInput';
import { Form } from '@/components/ui/form';
import AuthDivider from '@/components/utilities/AuthDivider';
import { GithubIcon } from 'lucide-react';
import { useState } from 'react';

const formSchema = z.object({
    name: z
        .string({
            message: 'Full name is required',
        })
        .min(2, { message: 'Full name must be at least 2 characters long' })
        .max(50, { message: 'Full name must be at most 50 characters long' }),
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

const Register = () => {
    const [isLoading, setIsLoading] = useState(false);
    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            name: '',
            email: '',
            password: '',
        },
    });

    function onSubmit(values: z.infer<typeof formSchema>) {
        setIsLoading(true);
        try {
            router.post(route('register'), values, {
                onSuccess: () => {
                    router.visit(route('dashboard'));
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
                <h1 className="font-sans text-3xl font-bold">Create Account</h1>
                <p className="font-semibold text-muted">
                    Already have an account?{' '}
                    <Link href="/login" className="underline">
                        Sign In
                    </Link>
                </p>
            </div>
            <div className="form-container">
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                        <CustomInput fieldType={FormFieldType.INPUT} formControl={form.control} name="name" placeholder="Full Name" />
                        <CustomInput fieldType={FormFieldType.INPUT} formControl={form.control} name="email" placeholder="Email Address" />
                        <CustomInput fieldType={FormFieldType.INPUT} formControl={form.control} name="password" placeholder="Password" secured />
                        <CustomButton type="submit" loading={isLoading}>
                            Create Account
                        </CustomButton>
                        <AuthDivider />
                        <CustomButton type="button" variant="secondary" icon={<GithubIcon className="scale-[1.5]" />} iconPosition="left">
                            Continue with GitHub
                        </CustomButton>
                        <p className="text-center text-sm text-muted">
                            By clicking the “Create Account” button, you agree to Creeper's{' '}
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

export default Register;
