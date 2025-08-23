import { Banknote, Calendar, CogIcon, Headphones, HelpCircle, Navigation, PersonStanding, Truck } from 'lucide-react';
import { useFormContext } from 'react-hook-form';
import z from 'zod';
import CustomInput, { FormFieldType } from '../CustomInput';

const formSchema = z.object({
    chatbotName: z.string(),
    chatbotTemplate: z.string(),
});

export type ChatbotFormValues = z.infer<typeof formSchema>;

const CreateFirstChatbot = () => {
    const { control } = useFormContext();

    return (
        <div>
            <h2 className="font-bold">Create your first AI chatbot</h2>
            <div className="form-container">
                <div className="space-y-6">
                    <CustomInput
                        fieldType={FormFieldType.INPUT}
                        formControl={control}
                        name="chatbot.chatbotName"
                        label="Chatbot Name"
                        placeholder="Eg. Alpha customer service bot"
                    />
                    <CustomInput
                        fieldType={FormFieldType.RADIOCARD}
                        formControl={control}
                        name="chatbot.chatbotTemplate"
                        radioValues={[
                            {
                                item: 'Customer Service',
                                icon: Headphones,
                                description: 'Answer FAQs, handle inquires, and resolve issues automatically.',
                            },
                            {
                                item: 'Event Assistant',
                                icon: Navigation,
                                description: 'Manage invitations, RSVPs, and real-time event inquiries.',
                            },
                            {
                                item: 'Appointment & Booking',
                                icon: Calendar,
                                description: 'Handle bookings or appointment for services, consultations, or sessions.',
                            },
                            {
                                item: 'Sales Assistant',
                                icon: Banknote,
                                description: 'Handle bookings or appointment for services, consultations, or sessions.',
                            },
                            { item: 'Concierge', icon: HelpCircle, description: 'Offer hotel/venue guests real-time service and bookings.' },
                            {
                                item: 'Personal Assistant',
                                icon: PersonStanding,
                                description: 'Supports busy professionals with scheduling, reminders, and quick info.',
                            },
                            { item: 'Order & Delivery', icon: Truck, description: 'Track and manage eCommerce orders and logistics inquiries.' },
                            {
                                item: 'Internal Workflow',
                                icon: CogIcon,
                                description: 'Helps startup/business teams manage task, onboard staff, or handle internal requests.',
                            },
                        ]}
                        label="Choose Template"
                    />
                </div>
            </div>
        </div>
    );
};

export default CreateFirstChatbot;
