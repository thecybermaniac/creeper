import CustomButton from '@/components/CustomButton';
import About from '@/components/onboarding/about';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useStepParam } from '@/hooks/use-step';
import { Link } from '@inertiajs/react';
import { ArrowLeft, ArrowRight } from 'lucide-react';

const steps = ['account-type', 'step2', 'step3'];

const Onboarding = () => {
    const [currentStep, setStep] = useStepParam();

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
                            {currentStep === 'step1' && 'Step 1/3'}
                            {currentStep === 'step2' && 'Step 2/3'}
                            {currentStep === 'step3' && 'Step 3/3'}
                        </span>
                    </div>

                    {/* Step 1 */}
                    <TabsContent value="account-type">
                        <About />
                    </TabsContent>

                    {/* Step 2 */}
                    <TabsContent value="step2">
                        <div>Change your password here.</div>
                    </TabsContent>

                    {/* Step 3 */}
                    <TabsContent value="step3">
                        <div>Final confirmation screen.</div>
                    </TabsContent>
                </Tabs>

                {/* Navigation buttons */}
                <div className="mt-8 flex items-center justify-between">
                    <CustomButton
                        type="button"
                        variant="secondary"
                        icon={<ArrowLeft className="h-4 w-4" />}
                        style={{ width: '150px' }}
                        iconPosition="left"
                        onClick={() => {
                            if (currentStep === 'step2') setStep('step1');
                            else if (currentStep === 'step3') setStep('step2');
                        }}
                    >
                        Previous
                    </CustomButton>
                    <CustomButton
                        type="button"
                        icon={<ArrowRight className="h-4 w-4" />}
                        style={{ width: '150px' }}
                        onClick={() => {
                            if (currentStep === 'step1') setStep('step2');
                            else if (currentStep === 'step2') setStep('step3');
                        }}
                    >
                        Continue
                    </CustomButton>
                </div>
                <div className='absolute bottom-4 w-full'>
                    <p className='text-center font-semibold text-muted'>Join thousands of developers and businesses creating intelligent chatbots with Creeper.</p>
                </div>
            </div>
        </div>
    );
};

export default Onboarding;
