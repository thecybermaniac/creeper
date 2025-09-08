import CustomButton from '@/components/CustomButton';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ChatbotModel } from '@/types';
import { router } from '@inertiajs/react';
import { Trash2 } from 'lucide-react';
import { useState } from 'react';

const DangerZone = ({ chatbot }: { chatbot: ChatbotModel }) => {
    const [isLoading, setIsLoading] = useState(false);
    const handleDelete = () => {
        setIsLoading(true);

        router.get(route('dashboard.chatbots.settings.delete', { chatbot: chatbot.slug }));
    };
    return (
        <Card className="border-destructive bg-background">
            <CardHeader>
                <CardTitle className="flex items-center gap-2 text-destructive">
                    <Trash2 className="h-5 w-5" />
                    Danger Zone
                </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="rounded-lg border border-destructive/20 bg-destructive/10 p-4">
                    <h3 className="mb-2 font-medium text-foreground">Delete Chatbot</h3>
                    <p className="mb-4 text-sm text-muted-foreground">
                        Once you delete a chatbot, there is no going back. This will permanently delete the chatbot and all its data.
                    </p>
                    <div className="w-[200px]">
                        <CustomButton
                            variant="destructive"
                            type="button"
                            icon={Trash2}
                            iconPosition="left"
                            onClick={handleDelete}
                            loading={isLoading}
                            disabled={isLoading}
                        >
                            Delete Chatbot
                        </CustomButton>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
};

export default DangerZone;
