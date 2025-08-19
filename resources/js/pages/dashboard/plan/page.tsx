import CustomButton from '@/components/CustomButton';
import SelectPlanCard from '@/components/SelectPlanCard';
import { cn } from '@/lib/utils';
import { Link } from '@inertiajs/react';
import { ArrowRight, Briefcase, Leaf, Rocket } from 'lucide-react';
import { useState } from 'react';
// @ts-ignore
import axios from 'axios';

interface SubscriptionPlanProps {
    id: number;
    icon: any;
    amount: number;
    plan_code: string;
    title: string;
    subtitle: string;
    description: string[];
    created_at: string;
    updated_at: string;
}

const SelectPlan = ({ plans, user_id, email }: { plans: SubscriptionPlanProps[]; user_id: string | number; email: string }) => {
    const [selected, setSelected] = useState<SubscriptionPlanProps>();
    const [loading, setIsloading] = useState(false);

    const getIconComponent = (iconName: string) => {
        switch (iconName) {
            case 'Leaf':
                return Leaf;
            case 'Briefcase':
                return Briefcase;
            case 'Rocket':
                return Rocket;
            default:
                return Leaf;
        }
    };

    const handlePayment = async () => {
        setIsloading(true);
        if (selected?.title !== 'Free Plan') {
            try {
                const response = await axios.post(route('subscription.initialize'), {
                    email,
                    amount: selected?.amount,
                    plan_code: selected?.plan_code,
                    metadata: {
                        user_id,
                        subscription_plan: selected?.title,
                        subscription_plan_id: selected?.id,
                    },
                });

                console.log('Payment Init Response', response.data);

                if (!response.data.status) {
                    alert(response.data.message);
                    return;
                }

                const { authorization_url } = response.data.data;

                window.open(authorization_url, '_self');
            } catch (error) {
                console.error('Payment Init Error', error);
            } finally {
                setIsloading(false);
            }
        }
    };

    return (
        <div className="px-[10%]">
            <div className="relative mx-auto my-auto flex h-screen w-full max-w-[1200px] flex-col justify-center">
                <div className="space-y-2">
                    <h1 className="font-sans text-3xl font-bold">Subscription Plan</h1>
                    <p className="font-semibold text-muted">Select a plan that suits your project and continue.</p>
                </div>
                <div className="mt-10 grid w-full grid-cols-3 gap-4">
                    {plans.map((plan, index) => {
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
                    })}
                </div>
                <p className="mt-4 text-center text-sm text-muted">
                    The pricing information displayed above doesn't include the full details. Check our{' '}
                    <Link href="/pricing" className="underline">
                        pricing
                    </Link>{' '}
                    page for more.
                </p>
                <div className="mt-8 flex justify-end">
                    <CustomButton
                        type="button"
                        loading={loading}
                        icon={<ArrowRight className="h-4 w-4" />}
                        style={{ width: '150px' }}
                        onClick={handlePayment}
                    >
                        Continue
                    </CustomButton>
                </div>
            </div>
        </div>
    );
};

export default SelectPlan;
