import { Head } from '@inertiajs/react';

import { PostForm } from '@/components/post-form';
import { AdminLayout } from '@/layouts/admin-layout';

export default function CreatePost() {
    return (
        <AdminLayout title="New post" description="Write it, then publish it now or keep it as a draft.">
            <Head title="New post" />
            <PostForm action="/admin/posts" method="post" submitLabel="Create post" />
        </AdminLayout>
    );
}
