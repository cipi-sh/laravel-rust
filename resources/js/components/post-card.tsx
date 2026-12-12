import { Link } from '@inertiajs/react';
import { ArrowRight } from 'lucide-react';

import { excerptOf, formatDate, readingTime } from '@/lib/content';
import type { Post } from '@/types';

export function PostCard({ post }: { post: Post }) {
    return (
        <article className="group relative flex flex-col gap-3 rounded-xl border bg-card p-6 shadow-xs transition-colors hover:bg-accent/40">
            <p className="text-xs text-muted-foreground">
                <time dateTime={post.published_at ?? undefined}>{formatDate(post.published_at)}</time>
                <span aria-hidden="true"> · </span>
                {readingTime(post.body)}
            </p>
            <h2 className="text-lg leading-snug font-semibold tracking-tight">
                <Link href={`/posts/${post.slug}`} className="after:absolute after:inset-0">
                    {post.title}
                </Link>
            </h2>
            <p className="line-clamp-3 text-sm text-muted-foreground">{excerptOf(post)}</p>
            <span className="mt-auto inline-flex items-center gap-1 text-sm font-medium">
                Read post
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
            </span>
        </article>
    );
}
