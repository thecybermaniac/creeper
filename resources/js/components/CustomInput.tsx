import { cn } from '@/lib/utils';
import { FormFieldProps } from '@/types';
import { ChevronLeft, ChevronRight, Eye, EyeOff, Info } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from './ui/form';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { RadioGroup, RadioGroupItem } from './ui/radio-group';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Textarea } from './ui/textarea';
import { Tooltip, TooltipContent, TooltipTrigger } from './ui/tooltip';

export enum FormFieldType {
    INPUT = 'input',
    SELECT = 'select',
    RADIO = 'radio',
    TEXTAREA = 'textarea',
    RADIOCARD = 'radio-card',
}

const RenderField = ({ field, props, secured: showPassword }: { field: any; props: FormFieldProps; secured: boolean }) => {
    const { fieldType, secured, placeholder, selectValues, radioValues, className, hideRadioButton, disabled } = props;

    const scrollRef = useRef<HTMLDivElement>(null);
    const [canScrollLeft, setCanScrollLeft] = useState(false);
    const [canScrollRight, setCanScrollRight] = useState(false);

    const updateScrollButtons = () => {
        if (!scrollRef.current) return;
        const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current;
        setCanScrollLeft(scrollLeft > 0);
        setCanScrollRight(scrollLeft + clientWidth < scrollWidth - 1);
    };

    useEffect(() => {
        updateScrollButtons();
        const el = scrollRef.current;
        if (!el) return;
        el.addEventListener('scroll', updateScrollButtons, { passive: true });
        window.addEventListener('resize', updateScrollButtons);
        return () => {
            el.removeEventListener('scroll', updateScrollButtons);
            window.removeEventListener('resize', updateScrollButtons);
        };
    }, []);

    const scroll = (dir: 'left' | 'right') => {
        if (!scrollRef.current) return;
        const cardWidth = 400 + 50; // w-[400px] + gap-4 (16px)
        scrollRef.current.scrollBy({
            left: dir === 'left' ? -cardWidth : cardWidth,
            behavior: 'smooth',
        });
    };

    switch (fieldType) {
        case FormFieldType.INPUT:
            return (
                <FormControl>
                    <Input
                        placeholder={placeholder}
                        {...field}
                        disabled={disabled}
                        className="h-14 w-full border-2 border-ring bg-input px-4 text-base placeholder:text-base placeholder:font-medium placeholder:text-input-text"
                        autoComplete="off"
                        type={!showPassword && secured ? 'password' : 'text'}
                    />
                </FormControl>
            );
        case FormFieldType.SELECT:
            return (
                <Select onValueChange={field.value} defaultValue={field.value}>
                    <SelectTrigger className="h-14 w-full border-2 border-ring bg-input font-medium text-input-text">
                        <SelectValue placeholder={placeholder} />
                    </SelectTrigger>
                    <SelectContent className="bg-input">
                        <div className="p-4">
                            {selectValues?.map((item, index) => (
                                <SelectItem value={item} className="px-4 py-4 font-medium">
                                    {item}
                                </SelectItem>
                            ))}
                        </div>
                    </SelectContent>
                </Select>
            );
        case FormFieldType.RADIO:
            return (
                <RadioGroup value={field.value} className="flex" onValueChange={field.onChange}>
                    {radioValues?.map(({ item, icon: Icon }, index) => {
                        const value = item.toLowerCase();
                        return (
                            <Label
                                key={index}
                                htmlFor={value}
                                className={cn(
                                    'flex h-14 w-full items-center justify-between gap-4 rounded-lg border-2 bg-input px-5',
                                    field.value == value ? 'border-primary' : 'border-ring',
                                    className,
                                )}
                            >
                                <div className="flex items-center gap-4">
                                    {Icon && <Icon size={20} className={cn(field.value == value ? 'text-primary' : 'text-input-text')} />}
                                    <span className="mt-1 text-base font-bold text-input-text">{item}</span>
                                </div>
                                <RadioGroupItem value={value} id={value} className={cn(hideRadioButton && 'hidden')} />
                            </Label>
                        );
                    })}
                </RadioGroup>
            );
        case FormFieldType.TEXTAREA:
            return (
                <Textarea
                    className={cn(
                        'h-40 w-full resize-none px-4 py-4 text-base placeholder:text-base placeholder:font-medium placeholder:text-input-text',
                        className,
                    )}
                    placeholder={placeholder}
                    {...field}
                />
            );
        case FormFieldType.RADIOCARD:
            return (
                <div className="relative w-full max-w-[1200px] overflow-hidden">
                    {/* Left button */}
                    {canScrollLeft && (
                        <button
                            type="button"
                            onClick={() => scroll('left')}
                            className="absolute top-1/2 left-0 z-10 -translate-y-1/2 rounded-full bg-background p-2 shadow-md"
                        >
                            <ChevronLeft className="h-5 w-5" />
                        </button>
                    )}

                    {/* Scrollable container */}
                    <RadioGroup
                        ref={scrollRef}
                        value={field.value}
                        onValueChange={field.onChange}
                        className="scrollbar-hide flex w-full max-w-full snap-x snap-mandatory gap-4 overflow-x-auto" // hide scrollbar w/ plugin or custom CSS
                    >
                        {radioValues?.map(({ item, description, icon: Icon }, index) => {
                            const value = item.toLowerCase();
                            return (
                                <Label
                                    key={index}
                                    htmlFor={value}
                                    className={cn(
                                        'flex h-full w-[400px] shrink-0 items-start justify-between gap-4 rounded-lg border-2 bg-input px-5 py-3',
                                        field.value == value ? 'border-primary' : 'border-ring',
                                        className,
                                    )}
                                >
                                    <div className="flex h-full w-full flex-col items-center justify-center gap-2 py-4">
                                        {Icon && <Icon size={28} className={cn(field.value == value ? 'text-primary' : 'text-input-text')} />}
                                        <div className="w-full text-center">
                                            <span className="mt-1 text-lg font-bold text-input-text">{item}</span>
                                            <p className="mt-1 text-muted">{description}</p>
                                        </div>
                                    </div>
                                    <RadioGroupItem value={value} id={value} className={cn('my-2 h-fit w-fit', hideRadioButton && 'hidden')} />
                                </Label>
                            );
                        })}
                    </RadioGroup>

                    {/* Right button */}
                    {canScrollRight && (
                        <button
                            type="button"
                            onClick={() => scroll('right')}
                            className="absolute top-1/2 right-0 z-10 -translate-y-1/2 rounded-full bg-background p-2 shadow-md"
                        >
                            <ChevronRight className="h-5 w-5" />
                        </button>
                    )}
                </div>
            );
    }
};

const CustomInput = (props: FormFieldProps) => {
    const { formControl, name, label, description, secured, info } = props;
    const [showPassword, setShowPassword] = useState(false);
    return (
        <div className="relative">
            <FormField
                control={formControl}
                name={name}
                render={({ field }) => (
                    <FormItem>
                        <div className="flex items-center gap-3">
                            {label && <FormLabel className="text-md font-medium !text-foreground">{label}</FormLabel>}
                            {info && (
                                <Tooltip>
                                    <TooltipTrigger asChild>
                                        <Info className="h-4 w-4 text-muted" />
                                    </TooltipTrigger>
                                    <TooltipContent>
                                        <p>{info}</p>
                                    </TooltipContent>
                                </Tooltip>
                            )}
                        </div>
                        <RenderField field={field} props={props} secured={showPassword} />
                        {description && <FormDescription>{description}</FormDescription>}
                        <FormMessage />
                    </FormItem>
                )}
            />
            {secured && (
                <div
                    className="absolute top-4 right-0 flex h-full cursor-pointer items-center justify-center pr-4"
                    onClick={() => setShowPassword(!showPassword)}
                >
                    {!showPassword ? <Eye fontVariant="outline" size={20} /> : <EyeOff fontVariant="outline" size={20} />}
                </div>
            )}
        </div>
    );
};

export default CustomInput;
