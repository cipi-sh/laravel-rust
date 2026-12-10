import { SiteFooter } from '@/components/site-footer';
import { SiteHeader } from '@/components/site-header';

export function BlogLayout({ children }: { children: React.ReactNode }) {
    return (
        <div className="flex min-h-svh flex-col">
            <SiteHeader />
            <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-10 sm:px-6 sm:py-14">{children}</main>
            <SiteFooter />
        </div>
    );
}
