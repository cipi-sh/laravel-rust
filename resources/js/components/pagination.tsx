import { Link } from '@inertiajs/react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

import { Button } from '@/components/ui/button';
import type { Paginated } from '@/types';

export function Pagination<T>({ page }: { page: Paginated<T> }) {
    if (page.last_page <= 1) {
        return null;
    }

    const numbers = page.links.slice(1, -1);

    return (
        <nav aria-label="Pagination" className="flex items-center justify-center gap-1">
            <PageButton href={page.prev_page_url} label="Previous">
                <ChevronLeft />
                <span className="hidden sm:inline">Previous</span>
            </PageButton>
            {numbers.map((link, index) =>
                link.url ? (
                    <Button
                        key={`${link.label}-${index}`}
                        variant={link.active ? 'outline' : 'ghost'}
                        size="icon"
                        asChild
                    >
                        <Link href={link.url} preserveScroll aria-current={link.active ? 'page' : undefined}>
                            {link.label}
                        </Link>
                    </Button>
                ) : (
                    <span key={`gap-${index}`} className="px-2 text-sm text-muted-foreground">
                        …
                    </span>
                ),
            )}
            <PageButton href={page.next_page_url} label="Next">
                <span className="hidden sm:inline">Next</span>
                <ChevronRight />
            </PageButton>
        </nav>
    );
}

function PageButton({ href, label, children }: { href: string | null; label: string; children: React.ReactNode }) {
    if (!href) {
        return (
            <Button variant="ghost" size="sm" disabled aria-label={label}>
                {children}
            </Button>
        );
    }

    return (
        <Button variant="ghost" size="sm" asChild>
            <Link href={href} aria-label={label}>
                {children}
            </Link>
        </Button>
    );
}
