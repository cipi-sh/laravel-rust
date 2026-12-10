import { Head, Link } from '@inertiajs/react';
import { ExternalLink } from 'lucide-react';

import { PostForm } from '@/components/post-form';
import { Button } from '@/components/ui/button';
import { AdminLayout } from '@/layouts/admin-layout';
import type { Post } from '@/types';

export default function EditPost({ post }: { post: Post }) {
    return (
        <AdminLayout
            title="Edit post"
            description={`/posts/${post.slug}`}
            actions={
                post.published_at ? (
                    <Button variant="outline" asChild>
                        <Link href={`/posts/${post.slug}`}>
                            <ExternalLink />
                            View
                        </Link>
                    </Button>
                ) : null
            }
        >
            <Head title={`Edit: ${post.title}`} />
            <PostForm post={post} action={`/admin/posts/${post.id}`} method="put" submitLabel="Save changes" />
        </AdminLayout>
    );
}
