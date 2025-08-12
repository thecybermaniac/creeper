import { cn } from '@/lib/utils';
import React from 'react';
import { Button } from './ui/button';

const CustomButton = ({
    children,
    loading,
    icon,
    iconPosition = 'right',
    ...props
}: React.ComponentProps<typeof Button> & { loading?: boolean; icon?: React.ReactNode; iconPosition?: 'left' | 'right' }) => {
    return (
        <Button
            {...props}
            className={cn('flex h-14 w-full items-center justify-center gap-4 cursor-pointer', {
                'flex-row-reverse': iconPosition === 'left',
                'opacity-75': loading || props.disabled,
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
                    {icon && <span className="flex-shrink-0">{icon}</span>}
                </>
            )}
        </Button>
    );
};

export default CustomButton;
