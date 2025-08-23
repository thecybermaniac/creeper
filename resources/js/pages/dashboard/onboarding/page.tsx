import CustomButton from '@/components/CustomButton';
import About from '@/components/onboarding/about';
import CreateFirstChatbot from '@/components/onboarding/chatbot';
import Organization from '@/components/onboarding/organization';
import { SubscriptionPlanProps } from '@/components/onboarding/plan';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useStepParam } from '@/hooks/use-step';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, router } from '@inertiajs/react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useEffect, useLayoutEffect, useState } from 'react';
import { FormProvider, useForm } from 'react-hook-form';
import z from 'zod';

const steps = ['account-type', 'step2', 'step3'] as const;

// (Optional) one schema for the whole wizard
const schema = z.object({
    about: z.object({
        accountType: z.enum(['business', 'individual']),
        businessName: z.string().min(1, 'Business name is required').optional(),
        businessTeamSize: z.string().min(1, 'Business team size is required'),
        brandName: z.string().optional(),
        brandCategory: z.string().optional(),
    }),
    organization: z.object({
        organizationName: z.string().min(1, 'Organization name is required'),
        organizationDescription: z.string().optional(),
    }),
    chatbot: z.object({
        chatbotName: z.string().min(1, 'Chatbot name is required'),
        chatbotTemplate: z.string().min(1),
    }),
});

const Onboarding = ({ plans, user_id, email }: { plans: SubscriptionPlanProps[]; user_id: string | number; email: string }) => {
    const form = useForm({
        resolver: zodResolver(schema), // or omit if you validate manually
        defaultValues: {
            about: { accountType: 'business', businessName: '', businessTeamSize: '1-10', brandName: '', brandCategory: 'E-Commerce' },
            organization: { organizationName: '', organizationDescription: '' },
            chatbot: { chatbotName: '', chatbotTemplate: 'customer service' },
        },
        shouldUnregister: false, // keep values when fields are hidden/unmounted
    });
    const [currentStep, setStep] = useStepParam();
    const [loading, setLoading] = useState(false);

    const stepFields: Record<string, string[]> = {
        'account-type': ['about.accountType', 'about.businessName', 'about.businessTeamSize', 'about.brandName', 'about.brandCategory'],
        step2: ['organization.organizationName', 'organization.organizationDescription'],
        step3: ['chatbot.chatbotName', 'chatbot.chatbotTemplate'],
    };

    // 👉 Local step that the UI uses; this lets the guard override the tab immediately
    const [uiStep, setUiStep] = useState<(typeof steps)[number]>(currentStep as any);

    // Keep local UI step in sync with URL step on first paint / changes
    useLayoutEffect(() => {
        setUiStep(currentStep as any);
    }, [currentStep]);

    // Guard: whenever UI step changes, validate all previous steps.
    useEffect(() => {
        (async () => {
            if (uiStep === 'step2') {
                const ok1 = await form.trigger(stepFields['account-type'], { shouldFocus: false });
                if (!ok1) {
                    setUiStep('account-type'); // fix the UI immediately
                    setStep('account-type'); // sync URL/query param
                    return;
                }
            }
            if (uiStep === 'step3') {
                const ok1 = await form.trigger(stepFields['account-type'], { shouldFocus: false });
                if (!ok1) {
                    setUiStep('account-type');
                    setStep('account-type');
                    return;
                }
                const ok2 = await form.trigger(stepFields['step2'], { shouldFocus: false });
                if (!ok2) {
                    setUiStep('step2');
                    setStep('step2');
                    return;
                }
            }
        })();
    }, [uiStep, form]);

    const handleNext = async () => {
        const fields = stepFields[uiStep] ?? [];
        const ok = await form.trigger(fields);
        if (!ok) return;

        if (uiStep === 'account-type') {
            setUiStep('step2');
            setStep('step2'); // sync URL
        } else if (uiStep === 'step2') {
            setUiStep('step3');
            setStep('step3'); // sync URL
        } else if (uiStep === 'step3') {
            const allData = form.getValues();
            await router.post(route('onboarding.submit'), allData, {
                onStart: () => setLoading(true),
                onFinish: () => setLoading(false),
            });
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
                <FormProvider {...form}>
                    <Tabs
                        value={uiStep}
                        onValueChange={(v) => {
                            setUiStep(v as any); // update UI immediately
                            setStep(v as any);
                        }}
                        className="mt-10 w-full"
                    >
                        <div className="flex items-center justify-between">
                            <TabsList className="flex gap-2 bg-transparent">
                                {steps.map((s) => (
                                    <TabsTrigger key={s} value={s} disabled className="tab-indicator" />
                                ))}
                            </TabsList>
                            <span>
                                {currentStep === 'account-type' && 'Step 1/3'}
                                {currentStep === 'step2' && 'Step 2/3'}
                                {currentStep === 'step3' && 'Step 3/3'}
                            </span>
                        </div>

                        {/* Step 1 */}
                        <TabsContent value="account-type" forceMount hidden={uiStep !== 'account-type'}>
                            <About />
                        </TabsContent>

                        {/* Step 2 */}
                        <TabsContent value="step2" forceMount hidden={uiStep !== 'step2'}>
                            <Organization />
                        </TabsContent>

                        {/* Step 3 */}
                        <TabsContent value="step3" forceMount hidden={uiStep !== 'step3'}>
                            <CreateFirstChatbot />
                        </TabsContent>
                    </Tabs>
                </FormProvider>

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
                        {currentStep !== 'step3' ? 'Continue' : 'Finish'}
                    </CustomButton>
                </div>
            </div>
        </div>
    );
};

export default Onboarding;
