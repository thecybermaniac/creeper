import { cn } from '@/lib/utils';
import React from 'react';
import { Button } from './ui/button';

const CustomButton = ({
    children,
    loading,
    icon,
    className,
    iconPosition = 'right',
    ...props
}: React.ComponentProps<typeof Button> & { loading?: boolean; icon?: any; className?: string; iconPosition?: 'left' | 'right' }) => {
    const Icon = icon;
    return (
        <Button
            {...props}
            className={cn('flex h-14 w-full cursor-pointer items-center justify-center gap-4', {
                'flex-row-reverse': iconPosition === 'left',
                'opacity-65': loading || props.disabled,
                className,
            })}
        >
            {loading ? (
                <div className="flex items-center justify-center">
                    <div className="flex space-x-1">
                        {[...Array(5)].map((_, i) => (
                            <div
                                key={i}
                                className="soundwave-animation w-1 rounded-full bg-foreground"
                                style={{
                                    height: '20px',
                                    animationDelay: `${i * 0.1}s`,
                                    animationDuration: '1.2s',
                                }}
                            />
                        ))}
                    </div>
                </div>
            ) : (
                <>
                    <span className="text-base font-bold">{children}</span>
                    {icon && (
                        <span className="h-5 w-4 flex-shrink-0 scale-[1.3]">
                            <Icon />
                        </span>
                    )}
                </>
            )}
        </Button>
    );
};

export default CustomButton;
