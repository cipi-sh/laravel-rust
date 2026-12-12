import { Form, Head, Link } from '@inertiajs/react';
import { LoaderCircle } from 'lucide-react';

import { Flash } from '@/components/flash';
import { InputError } from '@/components/input-error';
import { Logo } from '@/components/logo';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export default function Login() {
    return (
        <div className="flex min-h-svh flex-col items-center justify-center gap-6 bg-muted/30 p-6">
            <Head title="Sign in" />
            <Link href="/" className="flex items-center gap-2 font-semibold tracking-tight">
                <Logo className="size-6" />
                Cipi Blog
            </Link>
            <Card className="w-full max-w-sm">
                <CardHeader>
                    <CardTitle className="text-xl">Sign in</CardTitle>
                    <CardDescription>Use the admin account to write and publish posts.</CardDescription>
                </CardHeader>
                <CardContent>
                    <Form
                        action="/login"
                        method="post"
                        transform={(data) => ({ ...data, remember: data.remember === 'on' })}
                        resetOnError={['password']}
                        className="flex flex-col gap-5"
                    >
                        {({ errors, processing }) => (
                            <>
                                <Flash />
                                <div className="grid gap-2">
                                    <Label htmlFor="email">Email</Label>
                                    <Input
                                        id="email"
                                        name="email"
                                        type="email"
                                        autoComplete="email"
                                        placeholder="demo@cipi.sh"
                                        required
                                        autoFocus
                                        aria-invalid={errors.email ? true : undefined}
                                    />
                                    <InputError message={errors.email} />
                                </div>
                                <div className="grid gap-2">
                                    <Label htmlFor="password">Password</Label>
                                    <Input
                                        id="password"
                                        name="password"
                                        type="password"
                                        autoComplete="current-password"
                                        required
                                        aria-invalid={errors.password ? true : undefined}
                                    />
                                    <InputError message={errors.password} />
                                </div>
                                <div className="flex items-center gap-2">
                                    <Checkbox id="remember" name="remember" />
                                    <Label htmlFor="remember" className="font-normal">
                                        Remember me
                                    </Label>
                                </div>
                                <Button type="submit" className="w-full" disabled={processing}>
                                    {processing ? <LoaderCircle className="animate-spin" /> : null}
                                    Sign in
                                </Button>
                            </>
                        )}
                    </Form>
                </CardContent>
            </Card>
        </div>
    );
}
