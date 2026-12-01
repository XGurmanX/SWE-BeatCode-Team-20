import InlineText, { RichText } from "../exercise/InlineText";
import type { Difficulty } from "../../types/borrowed/data/exerciseOverviewTypes";
import {twoSumData } from "../../mockData.ts/exampleMockData";

const DIFFICULTY_STYLES: Record<Difficulty, string> = {
  Easy: "bg-success/10 text-success",
  Medium: "bg-amber-400/10 text-amber-400",
  Hard: "bg-red-400/10 text-red-400",
};


/** Left-hand panel: title, difficulty, tags, description, explanation, examples, constraints. */
export default function ExerciseExplanation() {
  const { number, title, tags, description, explanation, examples, constraints } = twoSumData.problem;
  const difficulty = twoSumData.problem.difficulty as Difficulty;

  return (
    <div className="flex h-full flex-col overflow-hidden rounded-lg border border-border bg-surface">
      <div className="flex h-10 shrink-0 items-center border-b border-border px-4 text-sm font-medium text-muted">
        Description
      </div>

      <div className="scrollbar-themed flex-1 overflow-y-auto px-5 py-4">
        <h1 className="text-xl font-semibold">
          {number}. {title}
        </h1>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${DIFFICULTY_STYLES[difficulty]}`}>
            {difficulty}
          </span>
          {tags.map((tag) => (
            <span key={tag} className="rounded-full border border-border px-2.5 py-0.5 text-xs text-muted">
              {tag}
            </span>
          ))}
        </div>

        <RichText text={description} className="mt-5 text-sm leading-relaxed" />

        {explanation && (
          <section className="mt-6">
            <h3 className="mb-2 text-sm font-semibold">Explanation</h3>
            <div className="rounded-md border-l-2 border-border-strong bg-bg/60 px-4 py-3">
              <RichText text={explanation} className="text-sm leading-relaxed" />
            </div>
          </section>
        )}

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