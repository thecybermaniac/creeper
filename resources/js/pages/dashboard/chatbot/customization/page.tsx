import ChatbotLayout from '@/components/ChatbotLayout';
import CustomButton from '@/components/CustomButton';
import CustomInput, { FormFieldType } from '@/components/CustomInput';
import FileDropzone from '@/components/FileDropzone';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Form } from '@/components/ui/form';
import { ChatbotModel } from '@/types';
import { zodResolver } from '@hookform/resolvers/zod';
import { router } from '@inertiajs/react';
import { Briefcase, Eye, MessageSquare, Palette, Save, SendHorizonal, Smile, Sparkles, Zap } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import z from 'zod';

const formSchema = z.object({
    personalityType: z.enum(['friendly', 'professional', 'enthusiastic', 'casual']).nullable(),
    welcomeMessage: z.string().optional(),
    fallbackMessage: z.string().optional(),
});

const CustomizationPage = ({ chatbot }: { chatbot: ChatbotModel }) => {
    const [isLoading, setIsLoading] = useState(false);
    const [file, setFile] = useState<File | null>(null);
    const chatbotTheme = JSON.parse(chatbot?.theme_settings);
    const [botVisualSettings, setBotVisualSettings] = useState({
        primaryColor: chatbotTheme?.primaryColor ?? '#ff6600',
        secondaryColor: chatbotTheme?.secondaryColor ?? '#272b35',
    });

    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            personalityType: chatbot.persona ?? 'friendly',
            welcomeMessage: chatbot.welcome_message ?? '',
            fallbackMessage: chatbot.fallback_message ?? '',
        },
        // This will update the form values if the chatbot prop changes
        values: {
            personalityType: chatbot.persona ?? 'friendly',
            welcomeMessage: chatbot.welcome_message ?? '',
            fallbackMessage: chatbot.fallback_message ?? '',
        },
    });

    const { control, handleSubmit } = form;

    const getBotAvatar = (profile?: boolean) => {
        return chatbot.avatar_url ? (
            profile ? (
                <img src={chatbot.avatar_url} alt="bot profile" className="h-8 w-8 rounded-full" />
            ) : (
                <img src={chatbot.avatar_url} alt="bot profile" className="h-6 w-6 rounded-full" />
            )
        ) : profile ? (
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary">
                <span className="text-sm font-bold text-foreground">{chatbot.name.charAt(0).toUpperCase()}</span>
            </div>
        ) : (
            <div
                className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full"
                style={{ backgroundColor: botVisualSettings.primaryColor }}
            >
                <span className="text-sm text-foreground">{chatbot.name.charAt(0).toUpperCase()}</span>
            </div>
        );
    };

    const onSubmit = (values: z.infer<typeof formSchema>) => {
        setIsLoading(true);

        const settings = {
            primaryColor: botVisualSettings.primaryColor,
            secondaryColor: botVisualSettings.secondaryColor,
        };

        const formData = new FormData();
        formData.append('theme_settings', JSON.stringify(settings));
        if (file) {
            formData.append('image', file);
        }
        formData.append('persona', values.personalityType || chatbot.persona || '');
        formData.append('welcomeMessage', values.welcomeMessage || chatbot.welcome_message || '');
        formData.append('fallbackMessage', values.fallbackMessage || chatbot.fallback_message || '');

        router.post(route('dashboard.chatbots.customization.store', { chatbot: chatbot.slug }), formData, {
            forceFormData: true,
            onSuccess: () => {
                router.reload()
                form.reset();
                setFile(null);
            },
            onFinish: () => setIsLoading(false),
            onError: (error) => {
                console.log(error);
            },
        });
    };

    return (
        <ChatbotLayout botName={chatbot.name} botStatus={chatbot.status}>
            <div className="mb-8 flex items-center justify-between">
                <div>
                    <h1 className="mb-2 text-3xl font-bold text-foreground">Customization</h1>
                    <p className="text-muted-foreground">Personalize your chatbot's appearance and personality</p>
                </div>

                <div className="flex gap-3 w-[200px]">
                    <CustomButton
                        type="button"
                        onClick={handleSubmit(onSubmit)}
                        loading={isLoading}
                        disabled={isLoading}
                        className="shadow-glow flex"
                        icon={Save}
                        iconPosition="left"
                    >
                        Save Changes
                    </CustomButton>
                </div>
            </div>

            <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
                {/* Customization Options */}
                <Form {...form}>
                    <div className="space-y-5 lg:col-span-2">
                        {/* Visual Branding */}
                        <Card className="border-ring bg-background">
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Palette className="h-5 w-5 text-primary" />
                                    Visual Branding
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-6">
                                <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                                    <div>
                                        <label className="mb-2 block text-sm font-medium text-foreground">Primary Color</label>
                                        <div className="flex items-center gap-3">
                                            <div
                                                className="h-12 w-12 rounded-lg border border-ring"
                                                style={{ backgroundColor: botVisualSettings.primaryColor }}
                                            ></div>
                                            <input
                                                type="color"
                                                name="primaryColor"
                                                value={botVisualSettings.primaryColor}
                                                onChange={(e) =>
                                                    setBotVisualSettings({
                                                        primaryColor: e.target.value,
                                                        secondaryColor: botVisualSettings.secondaryColor,
                                                    })
                                                }
                                                className="h-8 w-16 cursor-pointer rounded border border-border"
                                            />
                                            <span className="text-sm text-muted-foreground uppercase">{botVisualSettings.primaryColor}</span>
                                        </div>
                                    </div>

                                    <div>
                                        <label className="mb-2 block text-sm font-medium text-foreground">Secondary Color</label>
                                        <div className="flex items-center gap-3">
                                            <div
                                                className="h-12 w-12 rounded-lg border border-ring"
                                                style={{ backgroundColor: botVisualSettings.secondaryColor }}
                                            ></div>
                                            <input
                                                type="color"
                                                name="secondaryColor"
                                                value={botVisualSettings.secondaryColor}
                                                onChange={(e) =>
                                                    setBotVisualSettings({
                                                        primaryColor: botVisualSettings.primaryColor,
                                                        secondaryColor: e.target.value,
                                                    })
                                                }
                                                className="h-8 w-16 cursor-pointer rounded border border-border"
                                            />
                                            <span className="text-sm text-muted-foreground uppercase">{botVisualSettings.secondaryColor}</span>
                                        </div>
                                    </div>
                                </div>
                                <FileDropzone file={file} onFileChange={setFile} label="Upload New Logo" />
                            </CardContent>
                        </Card>

                        {/* Personality */}
                        <Card className="border-ring bg-background">
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Sparkles className="h-5 w-5 text-primary" />
                                    Personality & Greeting
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="mt-4 space-y-6">
                                <CustomInput
                                    formControl={control}
                                    fieldType={FormFieldType.RADIO}
                                    name="personalityType"
                                    radioValues={[
                                        { item: 'Friendly', icon: Smile },
                                        { item: 'Professional', icon: Briefcase },
                                        { item: 'Enthusiastic', icon: Zap },
                                        { item: 'Casual', icon: MessageSquare },
                                    ]}
                                    label="Personality Type"
                                    className="!bg-background"
                                />

                                <div className="flex w-full gap-4">
                                    <div className="w-full">
                                        <CustomInput
                                            formControl={control}
                                            fieldType={FormFieldType.TEXTAREA}
                                            name="welcomeMessage"
                                            label="Welcome Message"
                                            placeholder='E.g., "Hello! How can I assist you today?"'
                                            className="!bg-background"
                                        />
                                    </div>
                                    <div className="w-full">
                                        <CustomInput
                                            formControl={control}
                                            fieldType={FormFieldType.TEXTAREA}
                                            name="fallbackMessage"
                                            label="Fallback Message"
                                            placeholder={`E.g., "Sorry, your query couldn't be processed"`}
                                            className="!bg-background"
                                        />
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </Form>

                {/* Preview */}
                <div className="space-y-6">
                    <Card className="h-full border-ring bg-background">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Eye className="h-5 w-5 text-primary" />
                                Live Preview
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="h-full space-y-4 rounded-lg border border-ring/50 bg-background p-4">
                                {/* Chat Header */}
                                <div className="flex items-center gap-3 border-b border-ring/50 pb-3">
                                    {getBotAvatar(true)}
                                    <div>
                                        <h3 className="font-medium text-foreground">{chatbot.name}</h3>
                                    </div>
                                </div>

                                {/* Chat Messages */}
                                <div className="space-y-5">
                                    <div className="flex gap-3">
                                        {getBotAvatar()}
                                        <div className="max-w-[80%] rounded-lg p-3" style={{ backgroundColor: botVisualSettings.secondaryColor }}>
                                            <p className="text-sm text-foreground">Hi there! 👋 How can I help you today?</p>
                                        </div>
                                    </div>

                                    <div className="flex justify-end gap-3">
                                        <div className="max-w-[80%] rounded-lg p-3" style={{ backgroundColor: botVisualSettings.primaryColor }}>
                                            <p className="text-sm text-foreground">I need help with my account settings</p>
                                        </div>
                                        <div
                                            className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full"
                                            style={{ backgroundColor: botVisualSettings.secondaryColor }}
                                        >
                                            <span className="text-sm text-foreground">U</span>
                                        </div>
                                    </div>

                                    <div className="flex gap-3">
                                        {getBotAvatar()}
                                        <div className="max-w-[80%] rounded-lg p-3" style={{ backgroundColor: botVisualSettings.secondaryColor }}>
                                            <p className="text-sm text-foreground">
                                                I'd be happy to help with your account settings! What specifically would you like to change?
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex justify-end gap-3">
                                        <div className="max-w-[80%] rounded-lg p-3" style={{ backgroundColor: botVisualSettings.primaryColor }}>
                                            <p className="text-sm text-foreground">I would love to update my account username</p>
                                        </div>
                                        <div
                                            className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full"
                                            style={{ backgroundColor: botVisualSettings.secondaryColor }}
                                        >
                                            <span className="text-sm text-foreground">U</span>
                                        </div>
                                    </div>

                                    <div className="flex gap-3">
                                        {getBotAvatar()}
                                        <div className="max-w-[80%] rounded-lg p-3" style={{ backgroundColor: botVisualSettings.secondaryColor }}>
                                            <p className="text-sm text-foreground">
                                                Alright. Your current account username is Ursula. What would you like to change it to?
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex justify-end gap-3">
                                        <div className="max-w-[80%] rounded-lg p-3" style={{ backgroundColor: botVisualSettings.primaryColor }}>
                                            <p className="text-sm text-foreground">I would like to change it to Sarah.</p>
                                        </div>
                                        <div
                                            className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full"
                                            style={{ backgroundColor: botVisualSettings.secondaryColor }}
                                        >
                                            <span className="text-sm text-foreground">U</span>
                                        </div>
                                    </div>

                                    <div className="flex gap-3">
                                        {getBotAvatar()}
                                        <div className="max-w-[80%] rounded-lg p-3" style={{ backgroundColor: botVisualSettings.secondaryColor }}>
                                            <p className="text-sm text-foreground">
                                                Your username has been successfully updated to Sarah. Is there anything else I can assist you with
                                                today?
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex justify-end gap-3">
                                        <div className="max-w-[80%] rounded-lg p-3" style={{ backgroundColor: botVisualSettings.primaryColor }}>
                                            <p className="text-sm text-foreground">No, that's all for now. Thank you!</p>
                                        </div>
                                        <div
                                            className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full"
                                            style={{ backgroundColor: botVisualSettings.secondaryColor }}
                                        >
                                            <span className="text-sm text-foreground">S</span>
                                        </div>
                                    </div>
                                </div>

                                {/* Input Area */}
                                <div className="border-t border-ring pt-3">
                                    <div className="flex items-center gap-2">
                                        <input
                                            type="text"
                                            placeholder="Type your message..."
                                            className="flex-1 rounded-sm border border-ring bg-background px-4 py-1.5 text-sm"
                                            disabled
                                        />
                                        <Button size="sm" disabled>
                                            <SendHorizonal className="h-4 w-4" />
                                        </Button>
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </ChatbotLayout>
    );
};

export default CustomizationPage;
