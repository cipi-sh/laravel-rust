import { blocks, segments } from '@/lib/content';

export function PostBody({ body }: { body: string }) {
    return (
        <div className="flex flex-col gap-5 text-base leading-7 text-foreground/90">
            {blocks(body).map((block, index) =>
                block.type === 'heading' ? (
                    <h2 key={index} className="mt-4 text-xl font-semibold tracking-tight text-foreground">
                        {block.text}
                    </h2>
                ) : (
                    <p key={index}>
                        <Inline text={block.text} />
                    </p>
                ),
            )}
        </div>
    );
}

function Inline({ text }: { text: string }) {
    return segments(text).map((segment, index) =>
        segment.type === 'code' ? (
            <code key={index} className="rounded bg-muted px-1.5 py-0.5 font-mono text-[0.875em]">
                {segment.text}
            </code>
        ) : (
            <span key={index}>{segment.text}</span>
        ),
    );
}
