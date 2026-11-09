// Small building blocks shared by the console tabs.
import type { ButtonHTMLAttributes, ReactNode } from "react";
import type { ResultStatus } from "../../testData/exerciseTypes";

const STATUS_DOT: Record<ResultStatus, string> = {
  passed: "bg-success",
  failed: "bg-red-400",
  error: "bg-red-400",
};

interface CaseTabsProps {
  cases: { id?: string }[];
  selectedIndex: number;
  onSelect: (index: number) => void;
  /** Optional per-case status; shows a pass/fail dot. */
  statuses?: ResultStatus[];
}

/** "Case 1 / Case 2 / ..." selector. */
export function CaseTabs({ cases, selectedIndex, onSelect, statuses }: CaseTabsProps) {
  return (
    <div className="flex flex-wrap gap-2" role="tablist" aria-label="Test cases">
      {cases.map((c, i) => {
        const selected = i === selectedIndex;
        const status = statuses?.[i];
        return (
          <button
            key={c.id ?? i}
            type="button"
            role="tab"
            aria-selected={selected}
            onClick={() => onSelect(i)}
            className={`flex items-center gap-2 rounded-md px-3 py-1.5 text-sm transition-colors ${
              selected
                ? "bg-border text-text"
                : "text-muted hover:bg-border/50 hover:text-text"
            }`}
          >
            {status && (
              <>
                <span className={`size-1.5 rounded-full ${STATUS_DOT[status]}`} aria-hidden="true" />
                <span className="sr-only">{status}</span>
              </>
            )}
            Case {i + 1}
          </button>
        );
      })}
    </div>
  );
}

interface ValueBlockProps {
  label: string;
  value?: string | number | null;
  tone?: "default" | "error";
}

/** Labelled monospace box for an input, output or error value. */
export function ValueBlock({ label, value, tone = "default" }: ValueBlockProps) {
  const display = value === undefined || value === null || value === "" ? " " : String(value);
  return (
    <div>
      <div className="mb-1.5 text-xs font-medium text-muted">{label}</div>
      <pre
        className={`scrollbar-themed overflow-x-auto whitespace-pre-wrap break-all rounded-md border border-border bg-bg px-3 py-2 font-mono text-[13px] ${
          tone === "error" ? "text-red-400" : "text-text"
        }`}
      >
        {display}
      </pre>
    </div>
  );
}

export function EmptyState({ children }: { children: ReactNode }) {
  return (
    <div className="flex h-full min-h-32 flex-col items-center justify-center gap-3 text-center text-sm text-muted">
      {children}
    </div>
  );
}

export function Spinner() {
  return (
    <span
      className="inline-block size-4 animate-spin rounded-full border-2 border-border-strong border-t-primary"
      aria-hidden="true"
    />
  );
}

export function PrimaryButton({ children, className = "", ...props }: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      className={`rounded-md bg-primary px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-primary-hover ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}