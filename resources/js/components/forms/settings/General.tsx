import CustomButton from '@/components/CustomButton';
import CustomInput, { FormFieldType } from '@/components/CustomInput';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Form } from '@/components/ui/form';
import { Switch } from '@/components/ui/switch';
import { ChatbotModel } from '@/types';
import { zodResolver } from '@hookform/resolvers/zod';
import { Bot, Save } from 'lucide-react';
import { useForm } from 'react-hook-form';
import z from 'zod';

const formSchema = z.object({
    botName: z.string().min(2).max(100).nonempty(),
    botId: z.string().min(2).max(100).nonempty(),
    botDescription: z.string().min(2).max(100).nonempty(),
});

const General = ({ chatbot }: { chatbot: ChatbotModel }) => {
    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            botName: chatbot.name ?? '',
            botId: `${chatbot.slug}-${chatbot.id}`,
            botDescription: 'Customer support chatbot for handling common inquiries',
        },
        values: {
            botName: chatbot.name ?? '',
            botId: `${chatbot.slug}-${chatbot.id}`,
            botDescription: 'Customer support chatbot for handling common inquiries',
        },
    });

    function onSubmit(values: z.infer<typeof formSchema>) {
        ///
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
                    <form onClick={form.handleSubmit(onSubmit)} className="space-y-6">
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
                            <Switch defaultChecked={false} />
                        </div>

                        <div className="flex items-center justify-between">
                            <div>
                                <h3 className="font-medium text-foreground">Language Detection & Translation</h3>
                                <p className="text-sm text-muted-foreground">
                                    Let the chatbot automatically detect non-locale languages and translate
                                </p>
                            </div>
                            <Switch defaultChecked />
                        </div>

                        <div className="w-[200px]">
                            <CustomButton type="button" icon={Save} iconPosition='left'>Save Changes</CustomButton>
                        </div>
                    </form>
                </Form>
            </CardContent>
        </Card>
    );
};

export default General;
