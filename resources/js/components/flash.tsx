import { usePage } from '@inertiajs/react';
import { CircleCheck } from 'lucide-react';

import { Alert, AlertDescription } from '@/components/ui/alert';
import type { SharedProps } from '@/types';

export function Flash() {
    const { status } = usePage<SharedProps>().props;

    if (!status) {
        return null;
    }

    return (
        <Alert>
            <CircleCheck />
            <AlertDescription>{status}</AlertDescription>
        </Alert>
    );
}
