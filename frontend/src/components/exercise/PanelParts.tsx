// Small building blocks shared by the console tabs.
import type { ButtonHTMLAttributes, ReactNode } from "react";
import type { TestCase } from "../../types/borrowed/data/testCaseType";


interface CaseTabsProps {
  cases: TestCase[];
  selectedIndex: number;
  onSelect: (index: number) => void;
}

/** "Case 1 / Case 2 / ..." selector. */
export function CaseTabs({ cases, selectedIndex, onSelect }: CaseTabsProps) {
  return (
    <div className="flex flex-wrap gap-2" role="tablist" aria-label="Test cases">
      {cases.map((c, i) => {
        const selected = i === selectedIndex;
        return (
          <button
            key={c.testName?? i}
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
            Case {i + 1}
          </button>
        );
      })}
    </div>
  );
}

interface ValueBlockProps {
  label: string;
  value?: string | number | null | string[];
  tone?: "default" | "error";
}

/** Labelled monospace box for an input, output or error value. */
export function ValueBlock({ label, value, tone = "default" }: ValueBlockProps) {
  const display =
  value === undefined || value === null || value === "" 
      ? " " 
      : typeof value === "string"
      ? value
      : JSON.stringify(value);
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