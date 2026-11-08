import { useState, type ReactNode } from "react";
import InlineText, { RichText } from "./InlineText";
import { EmptyState, PrimaryButton, Spinner } from "./Panelparts";
import type { AIOverview, Complexity } from "../../testData/exerciseTypes";

interface AIOverviewTabProps {
  overview?: AIOverview | null;
  /** Called by the "Generate" / "Try again" buttons. Omit to hide them. */
  onRequest?: () => void;
}

/** AI feedback: complexity, review, and a hidden-by-default hint. */
export default function AIOverviewTab({ overview, onRequest }: AIOverviewTabProps) {
  const [hintOpen, setHintOpen] = useState(false);
  const status = overview?.status ?? "idle";

  if (status === "loading") {
    return (
      <EmptyState>
        <span className="flex items-center gap-2">
          <Spinner /> Analyzing your solution…
        </span>
      </EmptyState>
    );
  }

  if (status === "error") {
    return (
      <EmptyState>
        <p className="text-red-400">{overview?.error ?? "Couldn't generate an overview."}</p>
        {onRequest && <PrimaryButton onClick={onRequest}>Try again</PrimaryButton>}
      </EmptyState>
    );
  }

  if (status === "idle" || !overview) {
    return (
      <EmptyState>
        <p>Get a review of your code, a hint, and its time and space complexity.</p>
        {onRequest && <PrimaryButton onClick={onRequest}>Generate AI overview</PrimaryButton>}
      </EmptyState>
    );
  }

  const { review, hint, timeComplexity, spaceComplexity } = overview;

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3">
        <ComplexityCard label="Time" data={timeComplexity} />
        <ComplexityCard label="Space" data={spaceComplexity} />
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

function ComplexityCard({ label, data }: { label: string; data?: Complexity }) {
  const value = typeof data === "string" ? data : data?.value;
  const explanation = typeof data === "string" ? undefined : data?.explanation;

  return (
    <div className="rounded-md border border-border bg-bg px-4 py-3">
      <div className="text-xs font-medium uppercase tracking-wide text-muted">{label} complexity</div>
      <div className="mt-1 font-mono text-lg text-primary">{value ?? "—"}</div>
      {explanation && (
        <p className="mt-1 text-xs leading-relaxed text-muted">
          <InlineText text={explanation} />
        </p>
      )}
    </div>
  );
}