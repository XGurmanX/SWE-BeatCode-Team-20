import InlineText, { RichText } from "./InlineText";
import type { Difficulty, Problem } from "../../testData/exerciseTypes";

const DIFFICULTY_STYLES: Record<Difficulty, string> = {
  Easy: "bg-success/10 text-success",
  Medium: "bg-amber-400/10 text-amber-400",
  Hard: "bg-red-400/10 text-red-400",
};

interface ProblemExplanationProps {
  /** Pass null/undefined while loading to show a skeleton. */
  problem?: Problem | null;
}

/** Left-hand panel: title, difficulty, tags, description, examples, constraints. */
export default function ProblemExplanation({ problem }: ProblemExplanationProps) {
  return (
    <div className="flex h-full flex-col overflow-hidden rounded-lg border border-border bg-surface">
      <div className="flex h-10 shrink-0 items-center border-b border-border px-4 text-sm font-medium text-muted">
        Description
      </div>
      {problem ? <ProblemBody problem={problem} /> : <ProblemSkeleton />}
    </div>
  );
}

function ProblemBody({ problem }: { problem: Problem }) {
  const {
    number,
    title,
    difficulty,
    tags = [],
    description = "",
    examples = [],
    constraints = [],
  } = problem;

  return (
    <div className="scrollbar-themed flex-1 overflow-y-auto px-5 py-4">
      <h1 className="text-xl font-semibold">
        {number != null && `${number}. `}
        {title}
      </h1>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        {difficulty && (
          <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${DIFFICULTY_STYLES[difficulty]}`}>
            {difficulty}
          </span>
        )}
        {tags.map((tag) => (
          <span key={tag} className="rounded-full border border-border px-2.5 py-0.5 text-xs text-muted">
            {tag}
          </span>
        ))}
      </div>

      <RichText text={description} className="mt-5 text-sm leading-relaxed" />

      {examples.length > 0 && (
        <section className="mt-6 space-y-4">
          {examples.map((ex, i) => (
            <div key={i}>
              <h3 className="mb-2 text-sm font-semibold">Example {i + 1}</h3>
              <div className="space-y-1 rounded-md border-l-2 border-border-strong bg-bg/60 px-4 py-3 text-[13px]">
                <ExampleRow label="Input" value={ex.input} mono />
                <ExampleRow label="Output" value={ex.output} mono />
                {ex.explanation && <ExampleRow label="Explanation" value={ex.explanation} />}
              </div>
            </div>
          ))}
        </section>
      )}

      {constraints.length > 0 && (
        <section className="mt-6 pb-2">
          <h3 className="mb-2 text-sm font-semibold">Constraints</h3>
          <ul className="list-disc space-y-1.5 pl-5 text-sm marker:text-muted">
            {constraints.map((c, i) => (
              <li key={i}>
                <InlineText text={c} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

function ExampleRow({ label, value, mono = false }: { label: string; value: string; mono?: boolean }) {
  return (
    <p className="whitespace-pre-wrap wrap-break-word">
      <span className="font-medium text-muted">{label}: </span>
      <span className={mono ? "font-mono text-text" : "text-text"}>{value}</span>
    </p>
  );
}

function ProblemSkeleton() {
  return (
    <div className="flex-1 animate-pulse space-y-3 px-5 py-4" aria-label="Loading problem">
      <div className="h-6 w-2/3 rounded bg-border" />
      <div className="h-5 w-24 rounded-full bg-border" />
      <div className="mt-6 h-3 w-full rounded bg-border" />
      <div className="h-3 w-11/12 rounded bg-border" />
      <div className="h-3 w-4/5 rounded bg-border" />
      <div className="mt-6 h-20 w-full rounded bg-border" />
    </div>
  );
}