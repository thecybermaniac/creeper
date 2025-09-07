import CustomButton from '@/components/CustomButton';
import CustomInput, { FormFieldType } from '@/components/CustomInput';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Form } from '@/components/ui/form';
import { ChatbotModel } from '@/types';
import { zodResolver } from '@hookform/resolvers/zod';
import { Clipboard, Key, Save } from 'lucide-react';
import { useForm } from 'react-hook-form';
import z from 'zod';

const formSchema = z.object({
    developmentPublicKey: z.string().nonempty(),
    developmentSecretKey: z.string().nonempty(),
    developmentWebhookUrl: z.string().min(2).max(100).nonempty(),
});

const APIKeys = ({ chatbot }: { chatbot: ChatbotModel }) => {
    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            developmentPublicKey:
                'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InlmdnZmYm9tZHFlbWFjcWFrYmlxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTUxOTU3MTAsImV4cCI6MjA3MDc3MTcxMH0.r4i7CbWN6JnHXfzVdv7OoXB-7w45s5yKlndGQIeWRVc',
            developmentSecretKey:
                'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InlmdnZmYm9tZHFlbWFjcWFrYmlxIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1NTE5NTcxMCwiZXhwIjoyMDcwNzcxNzEwfQ.Pq_fa4a_4DtIwqs4WaidjdFn-0qbI29dSggfty3_1TY',
            developmentWebhookUrl: '',
        },
        values: {
            developmentPublicKey:
                'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InlmdnZmYm9tZHFlbWFjcWFrYmlxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTUxOTU3MTAsImV4cCI6MjA3MDc3MTcxMH0.r4i7CbWN6JnHXfzVdv7OoXB-7w45s5yKlndGQIeWRVc',
            developmentSecretKey:
                'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InlmdnZmYm9tZHFlbWFjcWFrYmlxIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1NTE5NTcxMCwiZXhwIjoyMDcwNzcxNzEwfQ.Pq_fa4a_4DtIwqs4WaidjdFn-0qbI29dSggfty3_1TY',
            developmentWebhookUrl: '',
        },
    });

    function onSubmit(values: z.infer<typeof formSchema>) {
        ///
    }
    return (
        <Card className="border-ring bg-background">
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <Key className="h-5 w-5" />
                    <span className="capitalize">{chatbot.status} API Keys</span>
                </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
                <Form {...form}>
                    <form onClick={form.handleSubmit(onSubmit)} className="space-y-6">
                        {chatbot.status === 'development' && (
                            <>
                                <div className="relative">
                                    <CustomInput
                                        formControl={form.control}
                                        fieldType={FormFieldType.INPUT}
                                        name="developmentPublicKey"
                                        label="Public Key"
                                        disabled
                                    />
                                    <Button variant="ghost" className="absolute top-10 right-2">
                                        <Clipboard />
                                    </Button>
                                </div>
                                <div className="relative">
                                    <CustomInput
                                        formControl={form.control}
                                        fieldType={FormFieldType.INPUT}
                                        name="developmentSecretKey"
                                        label="Secret Key"
                                        disabled
                                        secured
                                    />
                                    <Button variant="ghost" className="absolute top-10 right-12">
                                        <Clipboard />
                                    </Button>
                                </div>
                                <div className="relative">
                                    <CustomInput
                                        formControl={form.control}
                                        fieldType={FormFieldType.INPUT}
                                        name="developmentWebhookUrl"
                                        label="Webhook URL"
                                        placeholder="E.g http://example-webhook-url.com/example-route"
                                    />
                                    <Button variant="ghost" className="absolute top-10 right-2">
                                        <Save />
                                    </Button>
                                </div>
                            </>
                        )}
                        <div className="w-[200px]">
                            <CustomButton type="button" variant="secondary">
                                Generate New Keys
                            </CustomButton>
                        </div>
                    </form>
                </Form>
            </CardContent>
        </Card>
    );
};

export default APIKeys;
