export type Block = { type: 'heading'; text: string } | { type: 'paragraph'; text: string };

export type Segment = { type: 'text'; text: string } | { type: 'code'; text: string };

const dateFormat = new Intl.DateTimeFormat('en', { dateStyle: 'medium', timeZone: 'UTC' });

export function formatDate(value: string | null): string {
    if (!value) {
        return '—';
    }

    const date = new Date(value);

    return Number.isNaN(date.getTime()) ? '—' : dateFormat.format(date);
}

export function readingTime(body: string): string {
    const words = body.trim().split(/\s+/).filter(Boolean).length;

    return `${Math.max(1, Math.round(words / 220))} min read`;
}

export function blocks(body: string): Block[] {
    return body
        .replace(/\r\n/g, '\n')
        .split(/\n{2,}/)
        .map((chunk) => chunk.trim())
        .filter(Boolean)
        .map((chunk) =>
            chunk.startsWith('## ')
                ? { type: 'heading', text: chunk.slice(3).trim() }
                : { type: 'paragraph', text: chunk.replace(/\n/g, ' ') },
        );
}

export function segments(text: string): Segment[] {
    return text
        .split(/(`[^`]+`)/)
        .filter(Boolean)
        .map((part) =>
            part.startsWith('`') && part.endsWith('`')
                ? { type: 'code', text: part.slice(1, -1) }
                : { type: 'text', text: part },
        );
}

export function excerptOf(post: { excerpt: string | null; body: string }): string {
    if (post.excerpt) {
        return post.excerpt;
    }

    const text = post.body
        .replace(/^## .*$/gm, '')
        .replace(/\s+/g, ' ')
        .trim();

    return text.length > 180 ? `${text.slice(0, 177)}…` : text;
}
