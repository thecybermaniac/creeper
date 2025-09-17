import CustomButton from '@/components/CustomButton';
import CustomInput, { FormFieldType } from '@/components/CustomInput';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Form } from '@/components/ui/form';
import { Switch } from '@/components/ui/switch';
import { ChatbotModel } from '@/types';
import { zodResolver } from '@hookform/resolvers/zod';
import { router } from '@inertiajs/react';
import { Save, Shield } from 'lucide-react';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import z from 'zod';

const formSchema = z.object({
    rateLimiting: z.boolean(),
    allowedDomains: z.string().nullable(),
    conversationLogging: z.boolean(),
    dataEncryption: z.boolean(),
});

const Security = ({ chatbot }: { chatbot: ChatbotModel }) => {
    const [isLoading, setIsLoading] = useState(false);
    const chatbotAdvancedSettings = JSON.parse(chatbot?.advanced_settings);
    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        values: {
            rateLimiting: chatbotAdvancedSettings?.rateLimiting ?? true,
            allowedDomains: '',
            conversationLogging: chatbotAdvancedSettings?.conversationLogging ?? true,
            dataEncryption: chatbotAdvancedSettings?.dataEncryption ?? true,
        },
    });

    const { isDirty } = form.formState;

    function onSubmit(values: z.infer<typeof formSchema>) {
        setIsLoading(true);
        const advancedSettings = {
            languageDetection: chatbotAdvancedSettings.languageDetection,
            webhookUrl: chatbotAdvancedSettings.webhookUrl,
            rateLimiting: values.rateLimiting,
            allowedDomains: values.allowedDomains,
            conversationLogging: values.conversationLogging,
            dataEncryption: values.dataEncryption,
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
                    <Shield className="h-5 w-5" />
                    Security Settings
                </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <h3 className="font-medium text-foreground">Rate Limiting</h3>
                                <p className="text-sm text-muted-foreground">Limit requests per minute</p>
                            </div>
                            <Controller
                                control={form.control}
                                name="rateLimiting"
                                render={({ field }) => <Switch checked={field.value} onCheckedChange={field.onChange} />}
                            />
                        </div>

                        <CustomInput
                            formControl={form.control}
                            fieldType={FormFieldType.INPUT}
                            name="allowedDomains"
                            label="Allowed Domains"
                            placeholder="example.com, example2.com"
                        />

                        <div className="flex items-center justify-between">
                            <div>
                                <h3 className="font-medium text-foreground">Conversation Logging</h3>
                                <p className="text-sm text-muted-foreground">Store conversation history</p>
                            </div>
                            <Controller
                                control={form.control}
                                name="conversationLogging"
                                render={({ field }) => <Switch checked={field.value} onCheckedChange={field.onChange} />}
                            />
                        </div>

                        <div className="flex items-center justify-between">
                            <div>
                                <h3 className="font-medium text-foreground">Data Encryption</h3>
                                <p className="text-sm text-muted-foreground">Encrypt stored conversations</p>
                            </div>
                            <Controller
                                control={form.control}
                                name="dataEncryption"
                                render={({ field }) => <Switch checked={field.value} onCheckedChange={field.onChange} />}
                            />
                        </div>

                        <div className="w-[200px]">
                            <CustomButton type="submit" icon={Save} iconPosition="left" loading={isLoading} disabled={isLoading || !isDirty}>
                                Save Changes
                            </CustomButton>
                        </div>
                    </form>
                </Form>
            </CardContent>
        </Card>
    );
};

export default Security;
