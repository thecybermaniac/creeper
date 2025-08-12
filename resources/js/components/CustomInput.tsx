import { FormFieldProps } from '@/types';
import { Eye } from 'lucide-react';
import { FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from './ui/form';
import { Input } from './ui/input';

const CustomInput = ({ formControl, name, label, placeholder, description, secured }: FormFieldProps) => {
    return (
        <div className="relative">
            <FormField
                control={formControl}
                name={name}
                render={({ field }) => (
                    <FormItem>
                        {label && <FormLabel className="text-md font-medium text-input-text">{label}</FormLabel>}
                        <FormControl>
                            <Input
                                placeholder={placeholder}
                                {...field}
                                className="h-14 w-full border-2 border-ring bg-input px-4 placeholder:font-medium placeholder:text-input-text"
                                autoComplete="off"
                            />
                        </FormControl>
                        {description && <FormDescription>{description}</FormDescription>}
                        <FormMessage />
                    </FormItem>
                )}
            />
            {secured && (
                <div className="absolute top-0 right-0 flex h-full items-center justify-center pr-4">
                    <Eye fontVariant="outline" size={20} />
                </div>
            )}
        </div>
    );
};

export default CustomInput;
