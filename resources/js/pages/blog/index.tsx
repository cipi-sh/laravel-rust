import { Head, usePage } from '@inertiajs/react';
import { Newspaper } from 'lucide-react';

import { Flash } from '@/components/flash';
import { Pagination } from '@/components/pagination';
import { PostCard } from '@/components/post-card';
import { Badge } from '@/components/ui/badge';
import { BlogLayout } from '@/layouts/blog-layout';
import type { Paginated, Post, SharedProps } from '@/types';

export default function BlogIndex({ posts }: { posts: Paginated<Post> }) {
    const { stack } = usePage<SharedProps>().props;

    return (
        <BlogLayout>
            <Head title="Blog" />
            <section className="mb-10 flex flex-col items-start gap-4">
                <Badge variant="outline">{stack.name}</Badge>
                <h1 className="max-w-2xl text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
                    Notes on shipping apps to your own server
                </h1>
                <p className="max-w-2xl text-muted-foreground">{stack.tagline}</p>
            </section>

            <div className="flex flex-col gap-8">
                <Flash />
                {posts.data.length > 0 ? (
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {posts.data.map((post) => (
                            <PostCard key={post.id} post={post} />
                        ))}
                    </div>
                ) : (
                    <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed p-12 text-center">
                        <Newspaper className="size-8 text-muted-foreground" />
                        <p className="font-medium">No posts yet</p>
                        <p className="text-sm text-muted-foreground">Seed the database or write the first one.</p>
                    </div>
                )}
                <Pagination page={posts} />
            </div>
        </BlogLayout>
    );
}
