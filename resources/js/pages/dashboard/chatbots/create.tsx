import AppHeader from '@/components/AppHeader';
import CustomButton from '@/components/CustomButton';
import CustomInput, { FormFieldType } from '@/components/CustomInput';
import { Form } from '@/components/ui/form';
import { zodResolver } from '@hookform/resolvers/zod';
import { router } from '@inertiajs/react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import z from 'zod';

const formSchema = z.object({
    organizationName: z
        .string({ message: 'Organization name is required' })
        .max(100, { message: 'Organization name must be at most 100 characters long' }),
    organizationDescription: z.string().max(1000, { message: 'Organization description must be at most 1000 characters long' }).optional(),
});

const CreateOrganization = () => {
    const [isLoading, setIsLoading] = useState(false);
    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            organizationName: '',
            organizationDescription: '',
        },
    });

    function onSubmit(values: z.infer<typeof formSchema>) {
        setIsLoading(true);
        try {
            router.post(route('dashboard.organizations.store'), values, {
                onSuccess: () => {
                    router.visit(route('dashboard.organizations'));
                },
                onFinish: () => setIsLoading(false),
            });
        } catch (error) {
            console.log(error);
        }
    }

    return (
        <>
            <AppHeader links={[{ name: 'Organizations', href: route('dashboard.organizations') }, { name: 'Create Organization' }]} />
            <div className="mx-auto mt-10 flex max-w-[1200px] flex-col gap-5">
                <div className="flex w-full items-center justify-between">
                    <h1 className="text-3xl font-bold">New Organization</h1>
                </div>
                <div className="form-container">
                    <Form {...form}>
                        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                            <CustomInput
                                fieldType={FormFieldType.INPUT}
                                formControl={form.control}
                                name="organizationName"
                                label="Organization Name"
                                placeholder="Eg. Chatbot Organization"
                            />
                            <CustomInput
                                fieldType={FormFieldType.TEXTAREA}
                                formControl={form.control}
                                name="organizationDescription"
                                label="Organization Description (Optional)"
                                placeholder="Eg. I am an event chatbot organization"
                            />
                            <CustomButton type="submit" disabled={isLoading} loading={isLoading}>
                                Create Organization
                            </CustomButton>
                        </form>
                    </Form>
                </div>
            </div>
        </>
    );
};

export default CreateOrganization;
