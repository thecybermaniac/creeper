import { cn } from '@/lib/utils';
import { Briefcase, Leaf, Rocket } from 'lucide-react';
import { forwardRef, useImperativeHandle, useState } from 'react';
import SelectPlanCard from '../SelectPlanCard';
// @ts-ignore
import { Link } from '@inertiajs/react';
import axios from 'axios';

export interface SubscriptionPlanProps {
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

const Plan = forwardRef(
    (
        {
            plans,
            user_id,
            email,
            setSelectedPlan,
        }: { plans: SubscriptionPlanProps[]; user_id: string | number; email: string; setSelectedPlan: (value: string) => void },
        ref,
    ) => {
        const [selected, setSelected] = useState<SubscriptionPlanProps>();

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
            if (selected?.title !== 'Free Plan') {
                try {
                    const response = await axios.post(route('onboarding.subscription.initialize'), {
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

                    return response.data;
                } catch (error) {
                    console.error('Payment Init Error', error);
                }
            }
        };

        useImperativeHandle(ref, () => ({
            triggerPayment: async () => {
                console.log('triggerPayment called!');
                return await handlePayment(); // <-- forward the promise
            },
        }));

        return (
            <div>
                <h2 className="font-bold">Choose your plan</h2>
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
                                setSelected={() => {
                                    console.log('Clicked plan:', plan.title);
                                    setSelected(plan);
                                    setSelectedPlan(plan.title);
                                }}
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
            </div>
        );
    },
);

export default Plan;
