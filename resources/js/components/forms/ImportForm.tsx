import { zodResolver } from '@hookform/resolvers/zod';
import { router } from '@inertiajs/react';
import { DownloadCloud, Plus } from 'lucide-react';
import { useState } from 'react';
import { useFieldArray, useForm } from 'react-hook-form';
import z from 'zod';
import CustomButton from '../CustomButton';
import CustomInput, { FormFieldType } from '../CustomInput';
import FileDropzone from '../FileDropzone';
import { Form } from '../ui/form';
import { Label } from '../ui/label';

// ✅ Extend schema to include API URL + credentials
const formSchema = z.object({
    title: z.string().min(2).max(100).nonempty(),
    description: z.string().min(2).max(100).nonempty(),
    type: z.enum(['sql', 'json', 'csv', 'api']).nullable(),
    apiUrl: z.string().url().optional().or(z.literal('')), // only required if type = api
    credentials: z
        .array(
            z.object({
                key: z.string().nonempty('Key is required'),
                value: z.string().nonempty('Value is required'),
            }),
        )
        .optional(),
});

const ImportForm = ({
    slug,
    editting,
    setIsSheetOpen,
}: {
    slug: string;
    editting?: boolean;
    setIsSheetOpen: ({ sheet, status, editting }: { sheet: string; status: boolean; editting: boolean }) => void;
}) => {
    const [isLoading, setIsLoading] = useState(false);
    const [files, setFiles] = useState<File[]>([]);

    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            title: '',
            description: '',
            type: 'sql',
            apiUrl: '',
            credentials: [],
        },
    });

    const { control, watch, handleSubmit } = form;
    const { fields, append } = useFieldArray({
        control,
        name: 'credentials',
    });

    const selectedType = watch('type');

    function onSubmit(values: z.infer<typeof formSchema>) {
        setIsLoading(true);
        console.log('Type:');

        const formData = new FormData();
        const type = (values.type ?? 'sql').toLowerCase();

        formData.append('title', values.title);
        formData.append('description', values.description);
        formData.append('type', type);

        if (values.type === 'api') {
            formData.append('apiUrl', values.apiUrl || '');
            if (values.credentials) {
                values.credentials.forEach((cred, i) => {
                    formData.append(`credentials[${i}][key]`, cred.key);
                    formData.append(`credentials[${i}][value]`, cred.value);
                });
            }
        } else {
            if (files.length > 0) {
                files.forEach((file, index) => {
                    formData.append(`documents[${index}]`, file);
                });
            }
        }

        router.post(route('dashboard.chatbots.import-docs', { chatbot: slug }), formData, {
            forceFormData: true,
            onSuccess: () => {
                router.reload();
                setIsSheetOpen({ status: false, sheet: '', editting: false });
            },
            onFinish: () => setIsLoading(false),
            onError: (error) => {
                console.log(error);
            },
        });
    }

    // 👇 Define accepted file types per radio option
    const acceptMap: Record<string, Record<string, string[]>> = {
        sql: { 'application/sql': ['.sql'] },
        json: { 'application/json': ['.json'] },
        csv: { 'text/csv': ['.csv'] },
        api: {},
    };

    return (
        <div className="my-5">
            <Form {...form}>
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                    <CustomInput
                        fieldType={FormFieldType.INPUT}
                        formControl={control}
                        name="title"
                        placeholder="Enter training data title"
                        label="Data Title"
                    />

                    <CustomInput
                        fieldType={FormFieldType.TEXTAREA}
                        formControl={form.control}
                        name="description"
                        placeholder="E.g This data is meant to provide the chatbot the information regarding the policy of the business."
                        label="Description"
                        optional
                    />

                    <CustomInput
                        fieldType={FormFieldType.RADIO}
                        formControl={control}
                        name="type"
                        placeholder="Select data type"
                        radioValues={[{ item: 'SQL' }, { item: 'JSON' }, { item: 'CSV' }, { item: 'API' }]}
                        label="Data Type"
                        hideRadioButton
                        className="justify-center"
                    />

                    {selectedType !== 'api' ? (
                        <FileDropzone
                            files={files}
                            onFilesChange={setFiles}
                            multiple
                            label="Upload Files"
                            accept={acceptMap[selectedType || 'sql']}
                        />
                    ) : (
                        <>
                            <CustomInput
                                fieldType={FormFieldType.INPUT}
                                formControl={control}
                                name="apiUrl"
                                placeholder="Enter API URL"
                                label="API URL"
                            />

                            <div className="space-y-4">
                                <Label className="text-md font-medium text-foreground">API Credentials / Environment Variables</Label>
                                {fields.map((field, index) => (
                                    <div key={field.id} className="mt-1 grid grid-cols-2 gap-4">
                                        <CustomInput
                                            fieldType={FormFieldType.INPUT}
                                            formControl={control}
                                            name={`credentials.${index}.key`}
                                            placeholder="Key"
                                        />
                                        <CustomInput
                                            fieldType={FormFieldType.INPUT}
                                            formControl={control}
                                            name={`credentials.${index}.value`}
                                            placeholder="Value"
                                        />
                                    </div>
                                ))}

                                <CustomButton type="button" icon={Plus} onClick={() => append({ key: '', value: '' })} variant="secondary">
                                    Add Credential
                                </CustomButton>
                            </div>
                        </>
                    )}

                    <CustomButton type="submit" loading={isLoading} icon={DownloadCloud}>
                        Import
                    </CustomButton>
                </form>
            </Form>
        </div>
    );
};

export default ImportForm;
