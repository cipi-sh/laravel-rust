import { Link, usePage } from '@inertiajs/react';
import { LayoutDashboard, LogIn, LogOut } from 'lucide-react';

import { Logo } from '@/components/logo';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import type { SharedProps } from '@/types';

export function SiteHeader() {
    const { auth, stack } = usePage<SharedProps>().props;

    return (
        <header className="sticky top-0 z-40 border-b bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/60">
            <div className="mx-auto flex h-14 max-w-5xl items-center gap-3 px-4 sm:px-6">
                <Link href="/" className="flex items-center gap-2 font-semibold tracking-tight">
                    <Logo className="size-5" />
                    <span>Cipi Blog</span>
                </Link>
                <Badge variant="secondary" className="hidden sm:inline-flex">
                    {stack.name}
                </Badge>
                <nav className="ml-auto flex items-center gap-1">
                    <Button variant="ghost" size="sm" asChild>
                        <Link href="/">Blog</Link>
                    </Button>
                    {auth.user ? (
                        <>
                            <Button variant="ghost" size="sm" asChild>
                                <Link href="/admin/posts">
                                    <LayoutDashboard />
                                    Admin
                                </Link>
                            </Button>
                            <Button variant="outline" size="sm" asChild>
                                <Link href="/logout" method="post" as="button">
                                    <LogOut />
                                    Sign out
                                </Link>
                            </Button>
                        </>
                    ) : (
                        <Button variant="outline" size="sm" asChild>
                            <Link href="/login">
                                <LogIn />
                                Sign in
                            </Link>
                        </Button>
                    )}
                </nav>
            </div>
        </header>
    );
}
