import { Fragment } from "react";

/** Renders a string, styling any `backtick` segments as inline code. */
export default function InlineText({ text }: { text?: string }) {
  if (!text) return null;
  return (
    <>
      {text.split(/(`[^`]+`)/g).map((part, i) =>
        /^`[^`]+`$/.test(part) ? (
          <code
            key={i}
            className="rounded border border-border bg-bg px-1.5 py-0.5 font-mono text-[0.85em]"
          >
            {part.slice(1, -1)}
          </code>
        ) : (
          <Fragment key={i}>{part}</Fragment>
        )
      )}
    </>
  );
}

/** Splits text into paragraphs on blank lines and renders each with InlineText. */
export function RichText({ text, className = "" }: { text?: string; className?: string }) {
  if (!text) return null;
  const paragraphs = text
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <div className={`space-y-3 ${className}`}>
      {paragraphs.map((p, i) => (
        <p key={i}>
          <InlineText text={p} />
        </p>
      ))}
    </div>
  );
}