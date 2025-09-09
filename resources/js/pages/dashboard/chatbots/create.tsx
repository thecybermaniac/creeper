import AppHeader from '@/components/AppHeader';
import CustomButton from '@/components/CustomButton';
import CustomInput, { FormFieldType } from '@/components/CustomInput';
import FileDropzone from '@/components/FileDropzone';
import { Form } from '@/components/ui/form';
import { zodResolver } from '@hookform/resolvers/zod';
import { router } from '@inertiajs/react';
import { PlusIcon } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import z from 'zod';

const formSchema = z.object({
    chatbotName: z.string().min(2, { message: 'Chatbot name is required' }),
    chatbotDescription: z.string().min(2, { message: 'Chatbot description is required' }),
});

const CreateChatbot = () => {
    const [isLoading, setIsLoading] = useState(false);
    const [file, setFile] = useState<File | null>(null);

    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            chatbotName: '',
            chatbotDescription: ''
        },
    });

    function onSubmit(values: z.infer<typeof formSchema>) {
        setIsLoading(true);

        const formData = new FormData();
        formData.append('chatbotName', values.chatbotName);
        formData.append('chatbotDescription', values.chatbotDescription);
        if (file) {
            formData.append('image', file);
        }
        router.post(route('dashboard.chatbots.store'), formData, {
            forceFormData: true, // required for file uploads
            onSuccess: () => {
                router.visit(route('dashboard'));
            },
            onFinish: () => setIsLoading(false),
            onError: (error) => {
                console.log(error);
            },
        });
    }

    return (
        <>
            <AppHeader links={[{ name: 'Chatbots', href: route('dashboard.chatbots') }, { name: 'Create Chatbot' }]} />
            <div className="px-[10%] py-24">
                <div className="relative mx-auto my-10 flex w-full max-w-[1200px] flex-col justify-center">
                    <div className="space-y-2">
                        <h1 className="font-sans text-3xl font-bold">New Chatbot</h1>
                        <p className="font-semibold text-muted">Create a new Creeper chatbot.</p>
                    </div>
                    <div className="form-container">
                        <Form {...form}>
                            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                                <CustomInput
                                    fieldType={FormFieldType.INPUT}
                                    formControl={form.control}
                                    name="chatbotName"
                                    label="Chatbot Name"
                                    placeholder="Example Bot"
                                />

                                <CustomInput
                                    fieldType={FormFieldType.TEXTAREA}
                                    formControl={form.control}
                                    name="chatbotDescription"
                                    label="Chatbot Description"
                                    placeholder="E.g This is a customer support chatbot"
                                />

                                {/* Dropzone */}
                                <FileDropzone file={file} onFileChange={setFile} label="Chatbot Avatar" />

                                <CustomButton type="submit" disabled={isLoading} loading={isLoading} icon={PlusIcon}>
                                    Create Chatbot
                                </CustomButton>
                            </form>
                        </Form>
                    </div>
                </div>
            </div>
        </>
    );
};

export default CreateChatbot;
