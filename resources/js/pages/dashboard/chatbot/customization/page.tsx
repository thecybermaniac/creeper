import ChatbotLayout from '@/components/ChatbotLayout';
import CustomInput, { FormFieldType } from '@/components/CustomInput';
import FileDropzone from '@/components/FileDropzone';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Form } from '@/components/ui/form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Briefcase, Eye, MessageSquare, Palette, Save, SendHorizonal, Settings, Smile, Sparkles, Zap } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import z from 'zod';

const formSchema = z.object({
    title: z.string().min(2).max(100).nonempty(),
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

const CustomizationPage = ({ chatbot }: { chatbot: any }) => {
        const [files, setFiles] = useState<File | null>(null);

    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            title: '',
            type: 'sql',
            apiUrl: '',
            credentials: [],
        },
    });

    const { control, watch, handleSubmit } = form;

    return (
        <ChatbotLayout botName={chatbot.name} botStatus={chatbot.status}>
            <div className="mb-8 flex items-center justify-between">
                <div>
                    <h1 className="mb-2 text-3xl font-bold text-foreground">Customization</h1>
                    <p className="text-muted-foreground">Personalize your chatbot's appearance and personality</p>
                </div>

                <div className="flex gap-3">
                    <Button className="shadow-glow" onClick={handleSubmit((data) => console.log(data))}>
                        <Save className="h-4 w-4" />
                        Save Changes
                    </Button>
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
                                            <div className="h-12 w-12 rounded-lg border border-border bg-primary"></div>
                                            <input
                                                type="color"
                                                name="primaryColor"
                                                value="#FF6B35"
                                                className="h-8 w-16 cursor-pointer rounded border border-border"
                                            />
                                            <span className="text-sm text-muted-foreground">#FF6B35</span>
                                        </div>
                                    </div>

                                    <div>
                                        <label className="mb-2 block text-sm font-medium text-foreground">Secondary Color</label>
                                        <div className="flex items-center gap-3">
                                            <div className="h-12 w-12 rounded-lg border border-border bg-secondary"></div>
                                            <input
                                                type="color"
                                                name="secondaryColor"
                                                value="#374151"
                                                className="h-8 w-16 cursor-pointer rounded border border-border"
                                            />
                                            <span className="text-sm text-muted-foreground">#374151</span>
                                        </div>
                                    </div>
                                </div>
                                <FileDropzone file={files} onFileChange={setFiles} label='Upload New Logo'  />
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
                            <CardContent className="space-y-6 mt-4">
                                <CustomInput
                                    formControl={form.control}
                                    fieldType={FormFieldType.RADIO}
                                    name="personalityType"
                                    radioValues={[
                                        { item: 'Friendly', icon: Smile },
                                        { item: 'Professional', icon: Briefcase },
                                        { item: 'Enthusiastic', icon: Zap },
                                        { item: 'Casual', icon: MessageSquare },
                                    ]}
                                    label='Personality Type'
                                    className='!bg-background'
                                />

                                <CustomInput
                                    formControl={form.control}
                                    fieldType={FormFieldType.TEXTAREA}
                                    name="welcomeMessage"
                                    label='Welcome Message'
                                    placeholder='E.g., "Hello! How can I assist you today?"'
                                    className='!bg-background'
                                />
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
                                    {chatbot.avatar_url ? (
                                        <img src={chatbot.avatar_url} alt="bot profile" className="h-8 w-8 rounded-full" />
                                    ) : (
                                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary">
                                            <span className="text-sm font-bold text-foreground">{chatbot.name.charAt(0).toUpperCase()}</span>
                                        </div>
                                    )}
                                    <div>
                                        <h3 className="font-medium text-foreground">{chatbot.name}</h3>
                                    </div>
                                </div>

                                {/* Chat Messages */}
                                <div className="space-y-5">
                                    <div className="flex gap-3">
                                        <div className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-primary">
                                            <span className="text-sm text-foreground">{chatbot.name.charAt(0).toUpperCase()}</span>
                                        </div>
                                        <div className="max-w-[80%] rounded-lg bg-input p-3">
                                            <p className="text-sm text-foreground">Hi there! 👋 How can I help you today?</p>
                                        </div>
                                    </div>

                                    <div className="flex justify-end gap-3">
                                        <div className="max-w-[80%] rounded-lg bg-primary p-3">
                                            <p className="text-sm text-foreground">I need help with my account settings</p>
                                        </div>
                                        <div className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-secondary">
                                            <span className="text-sm text-foreground">U</span>
                                        </div>
                                    </div>

                                    <div className="flex gap-3">
                                        <div className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-primary">
                                            <span className="text-sm text-foreground">{chatbot.name.charAt(0).toUpperCase()}</span>
                                        </div>
                                        <div className="max-w-[80%] rounded-lg bg-input p-3">
                                            <p className="text-sm text-foreground">
                                                I'd be happy to help with your account settings! What specifically would you like to change?
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex justify-end gap-3">
                                        <div className="max-w-[80%] rounded-lg bg-primary p-3">
                                            <p className="text-sm text-foreground">I would love to update my account username</p>
                                        </div>
                                        <div className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-secondary">
                                            <span className="text-sm text-foreground">U</span>
                                        </div>
                                    </div>

                                    <div className="flex gap-3">
                                        <div className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-primary">
                                            <span className="text-sm text-foreground">{chatbot.name.charAt(0).toUpperCase()}</span>
                                        </div>
                                        <div className="max-w-[80%] rounded-lg bg-input p-3">
                                            <p className="text-sm text-foreground">
                                                Alright. Your current account username is Ursula. What would you like to change it to?
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex justify-end gap-3">
                                        <div className="max-w-[80%] rounded-lg bg-primary p-3">
                                            <p className="text-sm text-foreground">I would like to change it to Sarah.</p>
                                        </div>
                                        <div className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-secondary">
                                            <span className="text-sm text-foreground">U</span>
                                        </div>
                                    </div>

                                    <div className="flex gap-3">
                                        <div className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-primary">
                                            <span className="text-sm text-foreground">{chatbot.name.charAt(0).toUpperCase()}</span>
                                        </div>
                                        <div className="max-w-[80%] rounded-lg bg-input p-3">
                                            <p className="text-sm text-foreground">
                                                Your username has been successfully updated to Sarah. Is there anything else I can assist you with
                                                today?
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex justify-end gap-3">
                                        <div className="max-w-[80%] rounded-lg bg-primary p-3">
                                            <p className="text-sm text-foreground">No, that's all for now. Thank you!</p>
                                        </div>
                                        <div className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-secondary">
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
