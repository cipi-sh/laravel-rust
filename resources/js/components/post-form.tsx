import { Form, Link } from '@inertiajs/react';
import { LoaderCircle } from 'lucide-react';

import { InputError } from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import type { Post } from '@/types';

interface PostFormProps {
    post?: Post;
    action: string;
    method: 'post' | 'put';
    submitLabel: string;
}

export function PostForm({ post, action, method, submitLabel }: PostFormProps) {
    return (
        <Form
            action={action}
            method={method}
            transform={(data) => ({ ...data, published: data.published === 'on' })}
            options={{ preserveScroll: true }}
        >
            {({ errors, processing }) => (
                <Card>
                    <CardContent className="flex flex-col gap-6">
                        <div className="grid gap-2">
                            <Label htmlFor="title">Title</Label>
                            <Input
                                id="title"
                                name="title"
                                defaultValue={post?.title}
                                maxLength={255}
                                required
                                aria-invalid={errors.title ? true : undefined}
                            />
                            <InputError message={errors.title} />
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="excerpt">Excerpt</Label>
                            <Textarea
                                id="excerpt"
                                name="excerpt"
                                rows={2}
                                maxLength={300}
                                defaultValue={post?.excerpt ?? ''}
                                placeholder="One or two sentences for the home page. Optional."
                                aria-invalid={errors.excerpt ? true : undefined}
                            />
                            <InputError message={errors.excerpt} />
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="body">Body</Label>
                            <Textarea
                                id="body"
                                name="body"
                                rows={14}
                                defaultValue={post?.body}
                                required
                                className="font-mono text-sm"
                                aria-invalid={errors.body ? true : undefined}
                            />
                            <p className="text-xs text-muted-foreground">
                                Separate paragraphs with a blank line. Start a line with “## ” for a heading, and wrap
                                code in `backticks`.
                            </p>
                            <InputError message={errors.body} />
                        </div>
                        <div className="flex items-start gap-3 rounded-lg border p-4">
                            <Checkbox
                                id="published"
                                name="published"
                                defaultChecked={Boolean(post?.published_at)}
                                className="mt-0.5"
                            />
                            <div className="grid gap-1">
                                <Label htmlFor="published">Published</Label>
                                <p className="text-sm text-muted-foreground">
                                    Visible on the blog. Leave it unchecked to keep the post as a draft.
                                </p>
                            </div>
                        </div>
                    </CardContent>
                    <CardFooter className="justify-end gap-2 border-t pt-6">
                        <Button variant="outline" asChild>
                            <Link href="/admin/posts">Cancel</Link>
                        </Button>
                        <Button type="submit" disabled={processing}>
                            {processing ? <LoaderCircle className="animate-spin" /> : null}
                            {submitLabel}
                        </Button>
                    </CardFooter>
                </Card>
            )}
        </Form>
    );
}
