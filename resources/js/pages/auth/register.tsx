import AuthLayout from '@/components/AuthLayout';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link } from '@inertiajs/react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

import CustomButton from '@/components/CustomButton';
import CustomInput from '@/components/CustomInput';
import { Form } from '@/components/ui/form';
import { ArrowRightIcon } from 'lucide-react';

const formSchema = z.object({
    username: z.string().min(2).max(50),
});

const Register = () => {
    // 1. Define your form.
    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            username: '',
        },
    });

    // 2. Define a submit handler.
    function onSubmit(values: z.infer<typeof formSchema>) {
        // Do something with the form values.
        // ✅ This will be type-safe and validated.
        console.log(values);
    }
    return (
        <AuthLayout>
            <div className="space-y-2">
                <h1 className="font-display text-3xl font-bold">Create Account</h1>
                <p className="font-medium text-muted">
                    Already have an account?{' '}
                    <Link href="/login" className="text-primary-foreground hover:underline">
                        Log in
                    </Link>
                </p>
            </div>
            <div className="form-container">
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                        <CustomInput formControl={form.control} name="fullname" placeholder="Full Name" />
                        <CustomInput formControl={form.control} name="email" placeholder="Email Address" />
                        <CustomInput formControl={form.control} name="password" placeholder="Password" secured />
                        <p className='text-muted text-sm'>
                            By clicking the “Create Account” button, you agree to Creeper's{' '}
                            <Link href="/terms" className="text-primary-foreground hover:underline">
                                terms of service
                            </Link>{' '}
                            and{' '}
                            <Link href="/privacy" className="text-primary-foreground hover:underline">
                                privacy policy
                            </Link>
                            .
                        </p>
                        <CustomButton type="submit" icon={<ArrowRightIcon className="w-[20px] scale-[1.5]" />}>
                            Submit
                        </CustomButton>
                    </form>
                </Form>
            </div>
        </AuthLayout>
    );
};

export default Register;
