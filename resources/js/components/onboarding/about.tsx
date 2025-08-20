import { zodResolver } from '@hookform/resolvers/zod';
import { Building, User } from 'lucide-react';
import { useForm } from 'react-hook-form';
import z from 'zod';
import CustomInput, { FormFieldType } from '../CustomInput';
import { Form } from '../ui/form';

const formSchema = z.object({
    name: z.string().min(2, { message: 'Full name must be at least 2 characters' }),
    email: z.string().email(),
    accountType: z.string(),
});

const About = () => {
    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: { name: '', email: '', accountType: 'business' },
    });
    const accountType = form.watch('accountType'); 

    function onSubmit() {}
    return (
        <div>
            <h2 className="font-bold">Tell us more about yourself</h2>
            <div className="form-container">
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                        <CustomInput
                            fieldType={FormFieldType.CHECKBOX}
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
                                    name="select"
                                    label="What's your business' name?"
                                    placeholder="Eg. Chatbot Corporation"
                                />
                                <CustomInput
                                    fieldType={FormFieldType.CHECKBOX}
                                    formControl={form.control}
                                    name="organizationSize"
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
                                    name="select"
                                    label="What's your brand's name?"
                                    placeholder="Eg. Chatbot Brand"
                                />
                                <CustomInput
                                    fieldType={FormFieldType.CHECKBOX}
                                    formControl={form.control}
                                    name="organizationSize"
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
