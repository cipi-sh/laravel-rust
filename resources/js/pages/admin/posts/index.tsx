import { Head, Link, usePage } from '@inertiajs/react';
import { FileText, Gauge, Pencil, Plus, Send, SquarePen } from 'lucide-react';

import { DeletePostDialog } from '@/components/delete-post-dialog';
import { Pagination } from '@/components/pagination';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { AdminLayout } from '@/layouts/admin-layout';
import { formatDate } from '@/lib/content';
import type { Paginated, Post, SharedProps } from '@/types';

interface Stats {
    total: number;
    published: number;
    drafts: number;
}

export default function AdminPosts({ posts, stats }: { posts: Paginated<Post>; stats: Stats }) {
    const { stack } = usePage<SharedProps>().props;

    return (
        <AdminLayout
            title="Posts"
            description="Write, publish and remove the posts of the blog."
            actions={
                <>
                    {stack.benchmark ? (
                        <Button variant="outline" asChild>
                            <Link href="/admin/benchmark">
                                <Gauge />
                                Benchmark
                            </Link>
                        </Button>
                    ) : null}
                    <Button asChild>
                        <Link href="/admin/posts/create">
                            <Plus />
                            New post
                        </Link>
                    </Button>
                </>
            }
        >
            <Head title="Admin" />

            <div className="grid gap-4 sm:grid-cols-3">
                <StatCard label="Posts" value={stats.total} icon={<FileText />} />
                <StatCard label="Published" value={stats.published} icon={<Send />} />
                <StatCard label="Drafts" value={stats.drafts} icon={<SquarePen />} />
            </div>

            <Card className="gap-0 py-0">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead className="pl-6">Title</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead className="hidden md:table-cell">Published</TableHead>
                            <TableHead className="hidden md:table-cell">Updated</TableHead>
                            <TableHead className="pr-6 text-right">
                                <span className="sr-only">Actions</span>
                            </TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {posts.data.map((post) => (
                            <TableRow key={post.id}>
                                <TableCell className="max-w-xs truncate pl-6 font-medium sm:max-w-md">
                                    <Link href={`/admin/posts/${post.id}/edit`} className="hover:underline">
                                        {post.title}
                                    </Link>
                                </TableCell>
                                <TableCell>
                                    {post.published_at ? (
                                        <Badge variant="secondary">Published</Badge>
                                    ) : (
                                        <Badge variant="outline">Draft</Badge>
                                    )}
                                </TableCell>
                                <TableCell className="hidden text-muted-foreground md:table-cell">
                                    {formatDate(post.published_at)}
                                </TableCell>
                                <TableCell className="hidden text-muted-foreground md:table-cell">
                                    {formatDate(post.updated_at)}
                                </TableCell>
                                <TableCell className="pr-6">
                                    <div className="flex justify-end gap-1">
                                        <Button variant="ghost" size="icon" asChild>
                                            <Link
                                                href={`/admin/posts/${post.id}/edit`}
                                                aria-label={`Edit ${post.title}`}
                                            >
                                                <Pencil />
                                            </Link>
                                        </Button>
                                        <DeletePostDialog post={post} />
                                    </div>
                                </TableCell>
                            </TableRow>
                        ))}
                        {posts.data.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={5} className="py-10 text-center text-muted-foreground">
                                    No posts yet. Create the first one.
                                </TableCell>
                            </TableRow>
                        ) : null}
                    </TableBody>
                </Table>
            </Card>

            <Pagination page={posts} />

            <Card>
                <CardHeader>
                    <CardTitle>Runtime</CardTitle>
                    <CardDescription>What is serving this page right now.</CardDescription>
                </CardHeader>
                <CardContent>
                    <dl className="grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
                        <div className="flex justify-between gap-4 border-b pb-2">
                            <dt className="text-muted-foreground">Stack</dt>
                            <dd className="font-medium">{stack.name}</dd>
                        </div>
                        {stack.details.map((detail) => (
                            <div key={detail.label} className="flex justify-between gap-4 border-b pb-2">
                                <dt className="text-muted-foreground">{detail.label}</dt>
                                <dd className="text-right font-medium">{detail.value}</dd>
                            </div>
                        ))}
                    </dl>
                </CardContent>
            </Card>
        </AdminLayout>
    );
}

function StatCard({ label, value, icon }: { label: string; value: number; icon: React.ReactNode }) {
    return (
        <Card className="gap-2 py-5">
            <CardHeader className="flex flex-row items-center justify-between px-5 text-muted-foreground [&_svg]:size-4">
                <CardDescription>{label}</CardDescription>
                {icon}
            </CardHeader>
            <CardContent className="px-5">
                <p className="text-3xl font-semibold tracking-tight tabular-nums">{value}</p>
            </CardContent>
        </Card>
    );
}
