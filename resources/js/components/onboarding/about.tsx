import { zodResolver } from '@hookform/resolvers/zod';
import { Building, User } from 'lucide-react';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import z from 'zod';
import CustomInput, { FormFieldType } from '../CustomInput';
import { Form } from '../ui/form';

const formSchema = z.discriminatedUnion('accountType', [
    z.object({
        accountType: z.literal('business'),
        businessName: z.string().min(1, 'Business name is required'),
        businessTeamSize: z.string().min(1, 'Please select a team size'),
        brandName: z.string().nullable().optional(),
        brandCategory: z.string().nullable().optional(),
    }),
    z.object({
        accountType: z.literal('individual'),
        brandName: z.string().min(1, 'Brand name is required'),
        brandCategory: z.string().min(1, 'Please select a category'),
        businessName: z.string().nullable().optional(),
        businessTeamSize: z.string().nullable().optional(),
    }),
]);

export type AboutFormValues = z.infer<typeof formSchema>;

const About = ({
    onFormReady,
    defaultValues,
    onChange,
}: {
    onFormReady: (form: ReturnType<typeof useForm<AboutFormValues>>) => void;
    defaultValues: {};
    onChange: (value: any) => void;
}) => {
    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues,
    });
    const accountType = form.watch('accountType');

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
            <h2 className="font-bold">Tell us more about yourself</h2>
            <div className="form-container">
                <Form {...form}>
                    <form className="space-y-6">
                        <CustomInput
                            fieldType={FormFieldType.RADIO}
                            formControl={form.control}
                            name="accountType"
                            radioValues={[
                                { item: 'Business', icon: Building },
                                { item: 'Individual', icon: User },
                            ]}
                            label="What are you?"
                        />
                        {accountType == 'business' ? (
                            <>
                                <CustomInput
                                    fieldType={FormFieldType.INPUT}
                                    formControl={form.control}
                                    name="businessName"
                                    label="What's your business' name?"
                                    placeholder="Eg. Chatbot Corporation"
                                />
                                <CustomInput
                                    fieldType={FormFieldType.RADIO}
                                    formControl={form.control}
                                    name="businessTeamSize"
                                    radioValues={[{ item: '1-10' }, { item: '10-100' }, { item: '100-1000' }, { item: '1000+' }]}
                                    label="How many people does your business employ?"
                                    className="justify-center"
                                    hideRadioButton
                                />
                            </>
                        ) : (
                            <>
                                <CustomInput
                                    fieldType={FormFieldType.INPUT}
                                    formControl={form.control}
                                    name="brandName"
                                    label="What's your brand's name?"
                                    placeholder="Eg. Chatbot Brand"
                                />
                                <CustomInput
                                    fieldType={FormFieldType.RADIO}
                                    formControl={form.control}
                                    name="brandCategory"
                                    radioValues={[{ item: 'Freelancing' }, { item: 'E-Commerce' }, { item: 'Education' }, { item: 'Other' }]}
                                    label="What does your brand do?"
                                    className="justify-center"
                                    hideRadioButton
                                />
                            </>
                        )}
                    </form>
                </Form>
            </div>
        </div>
    );
};

export default About;
