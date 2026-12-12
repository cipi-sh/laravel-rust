import { Head, Link } from '@inertiajs/react';

import { Logo } from '@/components/logo';
import { Button } from '@/components/ui/button';

interface Props {
    error: {
        status: number;
        message: string;
    };
}

export default function ErrorPage({ error }: Props) {
    return (
        <div className="flex min-h-svh flex-col items-center justify-center gap-6 p-6 text-center">
            <Head title={`${error.status}`} />
            <Logo className="size-8" />
            <div className="flex flex-col gap-2">
                <p className="text-sm font-medium text-muted-foreground">Error {error.status}</p>
                <h1 className="text-2xl font-semibold tracking-tight">{error.message}</h1>
            </div>
            <Button variant="outline" asChild>
                <Link href="/">Back to the blog</Link>
            </Button>
        </div>
    );
}
