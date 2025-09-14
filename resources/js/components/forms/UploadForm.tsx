import { TrainingSheetProps } from '@/types';
import { zodResolver } from '@hookform/resolvers/zod';
import { router } from '@inertiajs/react';
import { UploadCloud } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import z from 'zod';
import CustomButton from '../CustomButton';
import CustomInput, { FormFieldType } from '../CustomInput';
import FileDropzone from '../FileDropzone';
import { Form } from '../ui/form';

const formSchema = z.object({
    title: z.string().min(2).max(100).nonempty(),
    description: z.string().optional(),
});

const UploadForm = ({ slug, setIsSheetOpen }: { slug: string; setIsSheetOpen: ({ sheet, status, }: TrainingSheetProps) => void }) => {
    const [isLoading, setIsLoading] = useState(false);
    const [files, setFiles] = useState<File[]>([]);
    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            title: '',
            description: ''
        },
    });

    function onSubmit(values: z.infer<typeof formSchema>) {
        setIsLoading(true);

        const formData = new FormData();
        formData.append('title', values.title);
        formData.append('description', values.description ?? '');
        if (files.length > 0) {
            files.forEach((file, index) => {
                formData.append(`documents[${index}]`, file);
            });
        }

        router.post(route('dashboard.chatbots.upload-docs', { chatbot: slug }), formData, {
            forceFormData: true, // required for file uploads
            onSuccess: () => {
                router.reload();
                setIsSheetOpen({ status: false, sheet: '' });
            },
            onFinish: () => setIsLoading(false),
            onError: (error) => {
                console.log(error);
            },
        });
    }

    return (
        <div className="my-5">
            <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                    <CustomInput
                        fieldType={FormFieldType.INPUT}
                        formControl={form.control}
                        name="title"
                        placeholder="E.g Business policy information"
                        label="Title"
                    />
                    <CustomInput
                        fieldType={FormFieldType.TEXTAREA}
                        formControl={form.control}
                        name="description"
                        placeholder="E.g This data is meant to provide the chatbot the information regarding the policy of the business."
                        label="Description"
                        optional
                    />

                    <FileDropzone
                        files={files}
                        onFilesChange={setFiles}
                        multiple
                        label="Upload Files"
                        accept={{
                            'application/pdf': ['.pdf'],
                            'application/msword': ['.doc'],
                            'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
                            'text/plain': ['.txt'],
                        }}
                    />
                    <CustomButton type="submit" loading={isLoading} icon={UploadCloud}>
                        Upload
                    </CustomButton>
                </form>
            </Form>
        </div>
    );
};

export default UploadForm;
