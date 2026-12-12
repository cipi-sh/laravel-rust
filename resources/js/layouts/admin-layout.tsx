import { Flash } from '@/components/flash';
import { SiteFooter } from '@/components/site-footer';
import { SiteHeader } from '@/components/site-header';

interface AdminLayoutProps {
    title: string;
    description?: string;
    actions?: React.ReactNode;
    children: React.ReactNode;
}

export function AdminLayout({ title, description, actions, children }: AdminLayoutProps) {
    return (
        <div className="flex min-h-svh flex-col bg-muted/30">
            <SiteHeader />
            <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6 px-4 py-10 sm:px-6">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                    <div className="flex flex-col gap-1">
                        <p className="text-sm font-medium text-muted-foreground">Admin</p>
                        <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
                        {description ? <p className="text-sm text-muted-foreground">{description}</p> : null}
                    </div>
                    {actions ? <div className="flex gap-2">{actions}</div> : null}
                </div>
                <Flash />
                {children}
            </main>
            <SiteFooter />
        </div>
    );
}
