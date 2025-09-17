import CustomButton from '@/components/CustomButton';
import CustomInput, { FormFieldType } from '@/components/CustomInput';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Form } from '@/components/ui/form';
import { Switch } from '@/components/ui/switch';
import { ChatbotModel } from '@/types';
import { zodResolver } from '@hookform/resolvers/zod';
import { router } from '@inertiajs/react';
import { Bot, Save } from 'lucide-react';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import z from 'zod';

const formSchema = z.object({
    botName: z.string().min(2).max(100),
    botId: z.string().min(2).max(100),
    botDescription: z.string().min(2).max(100),
    visibility: z.boolean(),
    languageDetection: z.boolean(),
});

const General = ({ chatbot }: { chatbot: ChatbotModel }) => {
    const [isLoading, setIsLoading] = useState(false);
    const advancedSettings = JSON.parse(chatbot?.advanced_settings);
    console.log(chatbot.visibility);
    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        values: {
            botName: chatbot.name || '',
            botId: `${chatbot.slug}-${chatbot.id}`,
            botDescription: 'Customer support chatbot for handling common inquiries',
            visibility: chatbot.visibility == 'public' ? true : false,
            languageDetection: advancedSettings?.languageDetection ?? true,
        },
    });

    const { isDirty } = form.formState;

    function onSubmit(values: z.infer<typeof formSchema>) {
        setIsLoading(true);
        const advancedSettings = {
            languageDetection: values.languageDetection,
        };

        const formData = new FormData();
        formData.append('botName', values.botName);
        formData.append('botDescription', values.botDescription);
        formData.append('visibility', values.visibility.toString());
        formData.append('advanced_settings', JSON.stringify(advancedSettings));

        console.log(formData.entries());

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
                    <Bot className="h-5 w-5" />
                    Bot Configuration
                </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <CustomInput formControl={form.control} fieldType={FormFieldType.INPUT} name="botName" label="Bot Name" />
                            </div>
                            <div>
                                <CustomInput formControl={form.control} fieldType={FormFieldType.INPUT} name="botId" label="Bot ID" disabled />
                            </div>
                        </div>

                        <div>
                            <CustomInput formControl={form.control} fieldType={FormFieldType.TEXTAREA} name="botDescription" label="Description" />
                        </div>

                        <div className="flex items-center justify-between">
                            <div>
                                <h3 className="font-medium text-foreground">Visibility Status</h3>
                                <p className="text-sm text-muted-foreground">Enable or disable this chatbot</p>
                            </div>
                            <Controller
                                control={form.control}
                                name="visibility"
                                render={({ field }) => <Switch checked={field.value} onCheckedChange={field.onChange} />}
                            />
                        </div>

                        <div className="flex items-center justify-between">
                            <div>
                                <h3 className="font-medium text-foreground">Language Detection & Translation</h3>
                                <p className="text-sm text-muted-foreground">
                                    Let the chatbot automatically detect non-locale languages and translate
                                </p>
                            </div>
                            <Controller
                                control={form.control}
                                name="languageDetection"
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

export default General;
