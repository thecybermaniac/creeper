const AuthDivider = () => {
    return (
        <div className="relative h-14">
            <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t-2 border-ring" />
                <div className="flex-shrink-0 px-3 text-foreground">or</div>
                <div className="w-full border-t-2 border-ring" />
            </div>
        </div>
    );
};

export default AuthDivider;
