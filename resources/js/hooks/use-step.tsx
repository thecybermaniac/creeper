import { router, usePage } from '@inertiajs/react';
import { useEffect } from 'react';

export function useStepParam(defaultStep = 'account-type') {
    const { url } = usePage();
    const searchParams = new URLSearchParams(url.split('?')[1] || '');
    const step = searchParams.get('step');

    useEffect(() => {
        if (!step) {
            router.replace({
                url: `${window.location.pathname}?step=${defaultStep}`,
                preserveState: true,
            });
        }
    }, [step, defaultStep]);

    const setStep = (newStep: string) => {
        router.replace({
            url: `${window.location.pathname}?step=${newStep}`,
            preserveState: true,
        });
    };

    return [step || defaultStep, setStep] as const;
}
