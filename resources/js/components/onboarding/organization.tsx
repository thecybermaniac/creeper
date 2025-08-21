import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import z from 'zod';
import CustomInput, { FormFieldType } from '../CustomInput';
import { Form } from '../ui/form';

const formSchema = z.object({
    organizationName: z.string(),
    organizationDescription: z.string().nullable(),
});

export type OrganizationFormValues = z.infer<typeof formSchema>;

const Organization = ({
    onFormReady,
    defaultValues,
    onChange,
}: {
    onFormReady: (form: ReturnType<typeof useForm<OrganizationFormValues>>) => void;
    defaultValues: {};
    onChange: (value: any) => void;
}) => {
    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues,
    });

    useEffect(() => {
        onFormReady(form);
    }, [form, onFormReady]);

    useEffect(() => {
        const subscription = form.watch((values) => {
            onChange(values); // push latest values to parent
        });
        return () => subscription.unsubscribe();
    }, [form, onChange]);

    return (
        <div>
            <h2 className="font-bold">Create an organization</h2>
            <div className="form-container">
                <Form {...form}>
                    <form className="space-y-6">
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
                    </form>
                </Form>
            </div>
        </div>
    );
};

export default Organization;
