import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';

const IconButton = ({ icon, content, handleClick }: { icon: any; content: string; handleClick: () => void }) => {
    const Icon = icon;
    return (
        <div className="border-ring nth-[1]:border-r-2 hover:opacity-75 cursor-pointer">
            <Tooltip>
                <TooltipTrigger asChild>
                    <Button variant="outline" onClick={handleClick}>
                        <Icon />
                    </Button>
                </TooltipTrigger>
                <TooltipContent>
                    <p>{content}</p>
                </TooltipContent>
            </Tooltip>
        </div>
    );
};

export default IconButton;
