export interface User {
    id: number;
    name: string;
    email: string;
}

export interface Post {
    id: number;
    title: string;
    slug: string;
    excerpt: string | null;
    body: string;
    published_at: string | null;
    created_at: string;
    updated_at: string;
}

export interface PaginationLink {
    url: string | null;
    label: string;
    active: boolean;
}

export interface Paginated<T> {
    data: T[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    next_page_url: string | null;
    prev_page_url: string | null;
    links: PaginationLink[];
}

export interface StackDetail {
    label: string;
    value: string;
}

export interface Stack {
    name: string;
    tagline: string;
    repository: string;
    details: StackDetail[];
    benchmark?: boolean;
}

export interface SharedProps {
    name: string;
    auth: { user: User | null };
    status: string | null;
    stack: Stack;
    [key: string]: unknown;
}
