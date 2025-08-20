import { cn } from '@/lib/utils';
import { FormFieldProps } from '@/types';
import { Eye, EyeOff } from 'lucide-react';
import { useState } from 'react';
import { FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from './ui/form';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { RadioGroup, RadioGroupItem } from './ui/radio-group';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';

export enum FormFieldType {
    INPUT = 'input',
    SELECT = 'select',
    CHECKBOX = 'checkbox',
}

const RenderField = ({ field, props, secured: showPassword }: { field: any; props: FormFieldProps; secured: boolean }) => {
    const { fieldType, secured, placeholder, selectValues, radioValues, className, hideRadioButton } = props;

    switch (fieldType) {
        case FormFieldType.INPUT:
            return (
                <FormControl>
                    <Input
                        placeholder={placeholder}
                        {...field}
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
        case FormFieldType.CHECKBOX:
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
                                    {Icon && <Icon size={28} className={cn(field.value == value ? 'text-primary' : 'text-input-text')} />}
                                    <span className="mt-1 text-lg font-bold text-input-text">{item}</span>
                                </div>
                                <RadioGroupItem value={value} id={value} className={cn(hideRadioButton && 'hidden')} />
                            </Label>
                        );
                    })}
                </RadioGroup>
            );
    }
};

const CustomInput = (props: FormFieldProps) => {
    const { formControl, name, label, description, secured } = props;
    const [showPassword, setShowPassword] = useState(false);
    return (
        <div className="relative">
            <FormField
                control={formControl}
                name={name}
                render={({ field }) => (
                    <FormItem>
                        {label && <FormLabel className="text-md font-medium text-input-text">{label}</FormLabel>}
                        <RenderField field={field} props={props} secured={showPassword} />
                        {description && <FormDescription>{description}</FormDescription>}
                        <FormMessage />
                    </FormItem>
                )}
            />
            {secured && (
                <div
                    className="absolute top-0 right-0 flex h-full cursor-pointer items-center justify-center pr-4"
                    onClick={() => setShowPassword(!showPassword)}
                >
                    {!showPassword ? <Eye fontVariant="outline" size={20} /> : <EyeOff fontVariant="outline" size={20} />}
                </div>
            )}
        </div>
    );
};

export default CustomInput;
