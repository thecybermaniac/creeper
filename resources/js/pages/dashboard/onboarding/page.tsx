import CustomButton from '@/components/CustomButton';
import About from '@/components/onboarding/about';
import CreateFirstChatbot from '@/components/onboarding/chatbot';
import Organization from '@/components/onboarding/organization';
import Plan, { SubscriptionPlanProps } from '@/components/onboarding/plan';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useStepParam } from '@/hooks/use-step';
import { Link } from '@inertiajs/react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useRef, useState } from 'react';

const steps = ['account-type', 'step2', 'step3', 'step4'];

const Onboarding = ({ plans, user_id, email }: { plans: SubscriptionPlanProps[]; user_id: string | number; email: string }) => {
    const [currentStep, setStep] = useStepParam();
    const [loading, isLoading] = useState(false);
    const [formData, setFormData] = useState({
        about: { accountType: 'business', businessName: '', businessTeamSize: '', brandName: '', brandCategory: '' },
        organization: { organizationName: '', organizationDescription: '' },
        chatbot: { chatbotName: '', chatbotTemplate: 'customer service' },
        plan: {},
    });

    // store form refs
    const formsRef = useRef<{ [key: string]: any }>({});
    const planRef = useRef<{ triggerPayment: () => void }>(null);

    const handleNext = async () => {
        const form = formsRef.current[currentStep];
        if (form) {
            const isValid = await form.trigger(); // runs zod validation
            if (!isValid) return; // stop if invalid
        }

        if (currentStep === 'account-type') setStep('step2');
        else if (currentStep === 'step2') setStep('step3');
        else if (currentStep === 'step3') setStep('step4');
        else if (currentStep === 'step4') {
            const allData = {
                about: formsRef.current['account-type'].getValues(),
                organization: formsRef.current['step2'].getValues(),
                chatbot: formsRef.current['step3'].getValues(),
            };
            console.log('Submitting:', allData);

            planRef.current?.triggerPayment();
        }
    };

    return (
        <div className="px-[10%]">
            <div className="relative mx-auto my-auto flex h-screen max-w-[1200px] flex-col justify-center">
                <div className="flex items-center justify-between">
                    <div className="space-y-2">
                        <h1 className="text-3xl font-bold">Account Setup</h1>
                        <p className="text-muted-foreground">Welcome to Creeper. Please follow the steps below to continue</p>
                    </div>
                    <Link href="/">
                        <img src="/assets/icons/logo-full.png" alt="logo" className="h-20 w-20" />
                    </Link>
                </div>

                <Tabs value={currentStep} onValueChange={setStep} className="mt-10 w-full">
                    <div className="flex items-center justify-between">
                        <TabsList className="flex gap-2 bg-transparent">
                            {steps.map((s) => (
                                <TabsTrigger key={s} value={s} disabled className="tab-indicator" />
                            ))}
                        </TabsList>
                        <span>
                            {currentStep === 'step1' && 'Step 1/4'}
                            {currentStep === 'step2' && 'Step 2/4'}
                            {currentStep === 'step3' && 'Step 3/4'}
                            {currentStep === 'step4' && 'Step 4/4'}
                        </span>
                    </div>

                    {/* Step 1 */}
                    <TabsContent value="account-type">
                        <About
                            onFormReady={(form) => (formsRef.current['account-type'] = form)}
                            defaultValues={formData.about}
                            onChange={(values) => setFormData((prev) => ({ ...prev, about: values }))}
                        />
                    </TabsContent>

                    {/* Step 2 */}
                    <TabsContent value="step2">
                        <Organization
                            onFormReady={(form) => (formsRef.current['step2'] = form)}
                            defaultValues={formData.organization}
                            onChange={(values) => setFormData((prev) => ({ ...prev, organization: values }))}
                        />
                    </TabsContent>

                    {/* Step 3 */}
                    <TabsContent value="step3">
                        <CreateFirstChatbot
                            onFormReady={(form) => (formsRef.current['step3'] = form)}
                            defaultValues={formData.chatbot}
                            onChange={(values) => setFormData((prev) => ({ ...prev, chatbot: values }))}
                        />
                    </TabsContent>
                    <TabsContent value="step4">
                        <Plan ref={planRef} plans={plans} user_id={user_id} email={email} />
                    </TabsContent>
                </Tabs>

                {/* Navigation buttons */}
                <div className="mt-8 flex items-center justify-between">
                    {currentStep !== 'account-type' && (
                        <CustomButton
                            type="button"
                            variant="secondary"
                            icon={<ArrowLeft className="h-4 w-4" />}
                            style={{ width: '150px' }}
                            iconPosition="left"
                            onClick={() => {
                                if (currentStep === 'step2') setStep('account-type');
                                else if (currentStep === 'step3') setStep('step2');
                                else if (currentStep === 'step4') setStep('step3');
                            }}
                            disabled={loading}
                        >
                            Previous
                        </CustomButton>
                    )}
                    <CustomButton
                        disabled={loading}
                        loading={loading}
                        type="button"
                        icon={<ArrowRight className="h-4 w-4" />}
                        style={{ width: '150px' }}
                        onClick={handleNext}
                    >
                        {currentStep !== 'step4' ? 'Continue' : 'Finish'}
                    </CustomButton>
                </div>
            </div>
        </div>
    );
};

export default Onboarding;
