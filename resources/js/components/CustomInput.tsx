import { FormFieldProps } from '@/types';
import { Eye, EyeOff } from 'lucide-react';
import { useState } from 'react';
import { FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from './ui/form';
import { Input } from './ui/input';

const CustomInput = ({ formControl, name, label, placeholder, description, secured }: FormFieldProps) => {
    const [showPassword, setShowPassword] = useState(false);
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
                                type={!showPassword && secured ? 'password' : 'text'}
                            />
                        </FormControl>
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
