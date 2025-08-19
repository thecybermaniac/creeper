import CustomButton from '@/components/CustomButton';
import { Link } from '@inertiajs/react';
import { ArrowRight } from 'lucide-react';
// @ts-ignore

const Onboarding = () => {
    return (
        <div className="px-[10%]">
            <div className="relative mx-auto my-auto flex h-screen w-full max-w-[1200px] flex-col justify-center">
                <div className="space-y-2">
                    <h1 className="font-sans text-3xl font-bold">Subscription Plan</h1>
                    <p className="font-semibold text-muted">Select a plan that suits your project and continue.</p>
                </div>
                <div className="mt-10 grid w-full grid-cols-3 gap-4">
                    {/* {plans.map((plan, index) => {
                        return (
                            <SelectPlanCard
                                key={index}
                                icon={(() => {
                                    const IconComponent = getIconComponent(plan.icon);
                                    return <IconComponent size={30} className={cn(selected?.id == plan.id ? 'text-primary/75' : 'text-muted')} />;
                                })()}
                                amount={plan.amount}
                                title={plan.title}
                                subtitle={plan.subtitle}
                                description={plan.description}
                                selected={selected?.id == plan.id}
                                setSelected={() => setSelected(plan)}
                            />
                        );
                    })} */}
                </div>
                <p className="mt-4 text-center text-sm text-muted">
                    The pricing information displayed above doesn't include the full details. Check our{' '}
                    <Link href="/pricing" className="underline">
                        pricing
                    </Link>{' '}
                    page for more.
                </p>
                <div className="mt-8 flex justify-end">
                    <CustomButton type="button" icon={<ArrowRight className="h-4 w-4" />} style={{ width: '150px' }} onClick={() => {}}>
                        Continue
                    </CustomButton>
                </div>
            </div>
        </div>
    );
};

export default Onboarding;
