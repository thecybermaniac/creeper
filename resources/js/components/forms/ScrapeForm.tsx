import { zodResolver } from '@hookform/resolvers/zod';
import { router } from '@inertiajs/react';
import { Plus } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import z from 'zod';
import CustomButton from '../CustomButton';
import CustomInput, { FormFieldType } from '../CustomInput';
import { Form } from '../ui/form';

const formSchema = z.object({
    title: z.string().min(2).max(100).nonempty(),
    description: z.string().optional(),
    scrapeUrls: z.string().min(2).max(1000).nonempty(),
});

const ScrapeForm = ({
    slug,
    setIsSheetOpen,
}: {
    slug: string;
    setIsSheetOpen: ({ sheet, status, editting }: { sheet: string; status: boolean; editting: boolean }) => void;
}) => {
    const [isLoading, setIsLoading] = useState(false);
    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            title: '',
            description: '',
            scrapeUrls: '',
        },
    });

    function onSubmit(values: z.infer<typeof formSchema>) {
        setIsLoading(true);

        router.post(route('dashboard.chatbots.scrape-urls', { chatbot: slug }), values, {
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

                    <CustomInput
                        fieldType={FormFieldType.INPUT}
                        formControl={form.control}
                        name="scrapeUrls"
                        placeholder="E.g https://example.com/posts, https://example2.com/articles"
                        label="Website URLs"
                    />
                    <CustomButton type="submit" loading={isLoading} icon={Plus}>
                        Add
                    </CustomButton>
                </form>
            </Form>
        </div>
    );
};

export default ScrapeForm;
