import CustomButton from '@/components/CustomButton';
import CustomInput, { FormFieldType } from '@/components/CustomInput';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Form } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ChatbotModel } from '@/types';
import { zodResolver } from '@hookform/resolvers/zod';
import { router } from '@inertiajs/react';
import { Clipboard, Key, Save } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import z from 'zod';

const formSchema = z.object({
    developmentWebhookUrl: z.string(),
});

const APIKeys = ({ chatbot }: { chatbot: ChatbotModel }) => {
    const [isLoading, setIsLoading] = useState(false);
    const chatbotAdvancedSettings = JSON.parse(chatbot.advanced_settings);
    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        values: {
            developmentWebhookUrl: chatbotAdvancedSettings.webhookUrl ?? '',
        },
    });

    const { isDirty } = form.formState;

    function onSubmit(values: z.infer<typeof formSchema>) {
        setIsLoading(true);
        console.log(values.developmentWebhookUrl);
        const advancedSettings = {
            languageDetection: chatbotAdvancedSettings.languageDetection,
            webhookUrl: values.developmentWebhookUrl,
        };

        const formData = new FormData();
        formData.append('advanced_settings', JSON.stringify(advancedSettings));

        router.post(route('dashboard.chatbots.settings.store', { chatbot: chatbot.slug }), formData, {
            forceFormData: true,
            onSuccess: () => {
                router.reload();
                form.reset();
            },
            onFinish: () => setIsLoading(false),
            onError: (error) => {
                console.log(error);
            },
        });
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
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                        {chatbot.status === 'development' && (
                            <>
                                <div className="relative">
                                    <div>
                                        <Label htmlFor="publicKey" className="text-md mb-1 font-medium !text-foreground">
                                            Public Key
                                        </Label>
                                        <Input
                                            id="publicKey"
                                            disabled
                                            value="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InlmdnZmYm9tZHFlbWFjcWFrYmlxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTUxOTU3MTAsImV4cCI6MjA3MDc3MTcxMH0.r4i7CbWN6JnHXfzVdv7OoXB-7w45s5yKlndGQIeWRVc"
                                            className="h-14 w-full border-2 border-ring bg-input px-4 text-base placeholder:text-base placeholder:font-medium placeholder:text-input-text"
                                        />
                                    </div>
                                    <Button variant="ghost" className="absolute top-10 right-2">
                                        <Clipboard />
                                    </Button>
                                </div>
                                <div className="relative">
                                    <div>
                                        <Label htmlFor="secretKey" className="text-md mb-1 font-medium !text-foreground">
                                            Secret Key
                                        </Label>
                                        <Input
                                            id="secretKey"
                                            type="password"
                                            disabled
                                            value="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InlmdnZmYm9tZHFlbWFjcWFrYmlxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTUxOTU3MTAsImV4cCI6MjA3MDc3MTcxMH0.r4i7CbWN6JnHXfzVdv7OoXB-7w45s5yKlndGQIeWRVc"
                                            className="h-14 w-full border-2 border-ring bg-input px-4 text-base placeholder:text-base placeholder:font-medium placeholder:text-input-text"
                                        />
                                    </div>
                                    <Button variant="ghost" className="absolute top-10 right-2">
                                        <Clipboard />
                                    </Button>
                                </div>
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
                            </>
                        )}
                        <div className="flex gap-3">
                            <div className="w-[200px]">
                                <CustomButton type="button" variant="secondary">
                                    Generate New Keys
                                </CustomButton>
                            </div>
                            <div className="w-[200px]">
                                <CustomButton type="submit" icon={Save} iconPosition="left" loading={isLoading} disabled={isLoading || !isDirty}>
                                    Save Changes
                                </CustomButton>
                            </div>
                        </div>
                    </form>
                </Form>
            </CardContent>
        </Card>
    );
};

export default APIKeys;
