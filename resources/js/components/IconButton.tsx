import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';

const IconButton = ({ icon, content, className, handleClick }: { icon: any; content: string; className?: string; handleClick: () => void }) => {
    const Icon = icon;
    return (
        <div className={`cursor-pointer border-ring py-2 px-3 hover:bg-ring/40 rounded-lg ${className}`}>
            <Tooltip>
                <TooltipTrigger asChild>
                    <div onClick={handleClick}>
                        <Icon className="h-4 w-4" />
                    </div>
                </TooltipTrigger>
                <TooltipContent>
                    <p>{content}</p>
                </TooltipContent>
            </Tooltip>
        </div>
    );
};

export default IconButton;
