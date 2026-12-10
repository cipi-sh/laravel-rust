import { usePage } from '@inertiajs/react';

import type { SharedProps } from '@/types';

export function SiteFooter() {
    const { stack } = usePage<SharedProps>().props;
    const runtime = stack.details
        .slice(0, 3)
        .map((detail) => detail.value)
        .join(' · ');

    return (
        <footer className="border-t">
            <div className="mx-auto flex max-w-5xl flex-col gap-2 px-4 py-8 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-6">
                <p>
                    Served by <span className="font-medium text-foreground">{stack.name}</span>
                    {runtime ? <span> · {runtime}</span> : null}
                </p>
                <p className="flex gap-4">
                    <a href={stack.repository} className="hover:text-foreground" target="_blank" rel="noreferrer">
                        Source
                    </a>
                    <a href="https://cipi.sh" className="hover:text-foreground" target="_blank" rel="noreferrer">
                        Deployed with Cipi
                    </a>
                </p>
            </div>
        </footer>
    );
}
