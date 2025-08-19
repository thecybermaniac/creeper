import { Link } from '@inertiajs/react';
import { ReactNode } from 'react';

const AuthLayout = ({ children }: { children: ReactNode }) => {
    return (
        <div className="flex h-screen max-h-screen justify-center">
            <section className="remove-scrollbar container my-auto">
                <div className="sub-container max-w-[496px]">{children}</div>
            </section>
            <div className="relative hidden xl:block max-w-[50%]">
                <img src="/assets/images/auth-thumbnail.png" alt="Auth Thumbnail" width={1000} height={1000} className="side-img max-w-[100%]" />
                <div className="side-img-overlay-bg"></div>
                <div className="absolute top-0 bottom-0 flex h-full w-full flex-col items-center justify-between px-10 py-6">
                    <Link href="/">
                        <img src="/assets/icons/logo-vertical.png" alt="Logo Vertical" className="" />
                    </Link>
                    <h4 className="mb-10 text-center font-sans text-xl font-medium">
                        Create, train, and launch AI chatbots in minutes — no coding required. Engage your audience, automate tasks, and let your bot
                        do the talking.
                    </h4>
                </div>
            </div>
        </div>
    );
};

export default AuthLayout;
