import { useState, type ReactNode } from "react";
import { RichText } from "./InlineText";
import { EmptyState, Spinner } from "./PanelParts";
// import type { AIOverview, Complexity } from "../../testData/exerciseTypes";
import type { AIOverview } from "../../hooks/useAIOverview";
import type { ProblemPageReviewState } from "../../pages/lesson/Problem";

interface AIOverviewTabProps {
  aiOverviewData: AIOverview | null | undefined,
  state: ProblemPageReviewState
}

/** AI feedback: complexity, review, and a hidden-by-default hint. */
export default function AIOverviewTab({ aiOverviewData, state }: AIOverviewTabProps) {
  const [hintOpen, setHintOpen] = useState(false);

  if (state === "reviewing") {
    return (
      <EmptyState>
        <span className="flex items-center gap-2">
          <Spinner /> Analyzing your solution…
        </span>
      </EmptyState>
    );
  }

  if (state === "requestError") {
    return (
      <EmptyState>
        <p className="text-red-400">Couldn't generate an overview.</p>
      </EmptyState>
    );
  }

  if (state === "idle" || !aiOverviewData) {
    return (
      <EmptyState>
        <p>Get a review of your code, a hint, and its time and space complexity.</p>
      </EmptyState>
    );
  }

  if (state === "noCode") {
    return (
      <EmptyState>
        <p>You cannot review a blank code submission</p>
      </EmptyState>
    )
  }

  const { review, hint, timeEfficiency, spaceEfficiency } = aiOverviewData;

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3">
        <ComplexityCard label="Time" data={timeEfficiency} />
        <ComplexityCard label="Space" data={spaceEfficiency} />
      </div>

      {review && (
        <Section title="Review">
          <RichText text={review} className="text-sm leading-relaxed" />
        </Section>
      )}

      {hint && (
        <Section title="Hint">
          {hintOpen ? (
            <RichText text={hint} className="text-sm leading-relaxed" />
          ) : (
            <button
              type="button"
              onClick={() => setHintOpen(true)}
              className="w-full rounded-md border border-dashed border-border-strong px-4 py-3 text-sm text-muted transition-colors hover:border-primary hover:text-text"
            >
              Reveal hint
            </button>
          )}
        </Section>
      )}
    </div>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted">{title}</h3>
      {children}
    </section>
  );
}

function ComplexityCard({ label, data }: { label: string; data: string }) {
  return (
    <div className="rounded-md border border-border bg-bg px-4 py-3">
      <div className="text-xs font-medium uppercase tracking-wide text-muted">{label} complexity</div>
      <div className="mt-1 font-mono text-lg text-primary">{data ?? "—"}</div>
    </div>
  );
}