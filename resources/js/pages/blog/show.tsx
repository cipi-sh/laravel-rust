import { Head, Link, usePage } from '@inertiajs/react';
import { ArrowLeft, Pencil } from 'lucide-react';

import { PostBody } from '@/components/post-body';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { BlogLayout } from '@/layouts/blog-layout';
import { excerptOf, formatDate, readingTime } from '@/lib/content';
import type { Post, SharedProps } from '@/types';

export default function BlogShow({ post }: { post: Post }) {
    const { auth } = usePage<SharedProps>().props;

    return (
        <BlogLayout>
            <Head title={post.title}>
                <meta name="description" content={excerptOf(post)} />
            </Head>
            <article className="mx-auto flex max-w-2xl flex-col gap-8">
                <div className="flex items-center justify-between gap-2">
                    <Button variant="ghost" size="sm" className="-ml-3" asChild>
                        <Link href="/">
                            <ArrowLeft />
                            All posts
                        </Link>
                    </Button>
                    {auth.user ? (
                        <Button variant="outline" size="sm" asChild>
                            <Link href={`/admin/posts/${post.id}/edit`}>
                                <Pencil />
                                Edit
                            </Link>
                        </Button>
                    ) : null}
                </div>

                <header className="flex flex-col gap-4">
                    <p className="text-sm text-muted-foreground">
                        <time dateTime={post.published_at ?? undefined}>{formatDate(post.published_at)}</time>
                        <span aria-hidden="true"> · </span>
                        {readingTime(post.body)}
                    </p>
                    <h1 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">{post.title}</h1>
                    {post.excerpt ? <p className="text-lg text-muted-foreground">{post.excerpt}</p> : null}
                </header>

                <Separator />

                <PostBody body={post.body} />
            </article>
        </BlogLayout>
    );
}
