import { cn } from '@/lib/utils';
import { Check } from 'lucide-react';
import CustomButton from './CustomButton';

interface SelectPlanProps {
    icon: any;
    amount: number | string;
    title: string;
    subtitle: string;
    description: string[];
    selected: boolean;
    setSelected: () => void;
}

const SelectPlanCard = ({ icon, amount, title, subtitle, description, selected, setSelected }: SelectPlanProps) => {
    return (
        <div className={cn('relative w-full rounded-lg border-2 bg-input p-8 h-[500px]', selected ? 'border-primary' : 'border-muted')}>
            <div className="flex flex-col items-center justify-center gap-2">
                {icon}
                <h1 className="mt-3 text-center text-xl font-bold text-foreground">{title}</h1>
                <h1 className="text-base font-semibold">${amount} / Mo</h1>
                <p className="text-center text-muted">{subtitle}</p>
            </div>
            <ul className="mt-8 mb-8 flex flex-col justify-center gap-2">
                {description.map((item, index) => (
                    <li className="flex items-center gap-4" key={index}>
                        <Check className="text-green-500 w-4 h-4" />
                        <span className='w-fit h-fit text-sm'>{item}</span>
                    </li>
                ))}
            </ul>
            <div className='absolute bottom-4 right-5 left-5'>
                <CustomButton type="button" onClick={setSelected} disabled={selected}>
                    {selected ? 'Selected' : 'Select Plan'}
                </CustomButton>
            </div>
        </div>
    );
};

export default SelectPlanCard;
