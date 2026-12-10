import { router } from '@inertiajs/react';
import { Trash2 } from 'lucide-react';
import { useState } from 'react';

import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import type { Post } from '@/types';

export function DeletePostDialog({ post }: { post: Post }) {
    const [open, setOpen] = useState(false);
    const [processing, setProcessing] = useState(false);

    function destroy() {
        router.delete(`/admin/posts/${post.id}`, {
            preserveScroll: true,
            onStart: () => setProcessing(true),
            onFinish: () => {
                setProcessing(false);
                setOpen(false);
            },
        });
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button variant="ghost" size="icon" aria-label={`Delete ${post.title}`}>
                    <Trash2 />
                </Button>
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Delete this post?</DialogTitle>
                    <DialogDescription>
                        “{post.title}” will be removed for good. This cannot be undone.
                    </DialogDescription>
                </DialogHeader>
                <DialogFooter>
                    <DialogClose asChild>
                        <Button variant="outline">Cancel</Button>
                    </DialogClose>
                    <Button variant="destructive" onClick={destroy} disabled={processing}>
                        Delete post
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
