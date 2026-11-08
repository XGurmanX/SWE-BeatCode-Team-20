import { useState } from "react";
import AIOverviewTab from "./AioverviewTab";
import OutputTab from "./OutputTab";
import TestCasesTab from "./TestcasesTab";
import type { AIOverview, ResultsTab, TestCase, TestResult } from "../../testData/exerciseTypes";

const TABS: { id: ResultsTab; label: string }[] = [
  { id: "testcases", label: "Test Cases" },
  { id: "output", label: "Output" },
  { id: "ai", label: "AI Overview" },
];

interface ConsolePanelProps {
  testCases?: TestCase[];
  results?: TestResult[] | null;
  isRunning?: boolean;
  aiOverview?: AIOverview | null;
  onRequestAIOverview?: () => void;
  /** Pass both to control the tab from the parent (e.g. jump to "output" on Run). */
  activeTab?: ResultsTab;
  onTabChange?: (tab: ResultsTab) => void;
}

/** Console panel under the editor: Test Cases / Output / AI Overview. */
export default function ConsolePanel({
  testCases = [],
  results,
  isRunning = false,
  aiOverview,
  onRequestAIOverview,
  activeTab,
  onTabChange,
}: ConsolePanelProps) {
  const [internalTab, setInternalTab] = useState<ResultsTab>("testcases");
  const tab = activeTab ?? internalTab;
  const setTab = onTabChange ?? setInternalTab;

  const resultCount = results?.length ?? 0;
  const passedCount = results?.filter((r) => r.status === "passed").length ?? 0;

  return (
    <div className="flex h-full flex-col overflow-hidden rounded-lg border border-border bg-surface">
      <div role="tablist" aria-label="Console" className="flex h-10 shrink-0 items-stretch gap-1 border-b border-border px-2">
        {TABS.map((t) => {
          const selected = t.id === tab;
          return (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => setTab(t.id)}
              className={`relative px-3 text-sm font-medium transition-colors ${
                selected ? "text-text" : "text-muted hover:text-text"
              }`}
            >
              {t.label}
              {t.id === "output" && resultCount > 0 && !isRunning && (
                <span className={`ml-2 text-xs ${passedCount === resultCount ? "text-success" : "text-red-400"}`}>
                  {passedCount}/{resultCount}
                </span>
              )}
              {selected && <span className="absolute inset-x-2 bottom-0 h-0.5 rounded-full bg-primary" />}
            </button>
          );
        })}
      </div>

      {/* Tabs stay mounted (just hidden) so the selected case and revealed hint survive tab switches. */}
      <div role="tabpanel" className="scrollbar-themed min-h-0 flex-1 overflow-y-auto p-4">
        <div className="h-full" hidden={tab !== "testcases"}>
          <TestCasesTab testCases={testCases} />
        </div>
        <div className="h-full" hidden={tab !== "output"}>
          <OutputTab testCases={testCases} results={results} isRunning={isRunning} />
        </div>
        <div className="h-full" hidden={tab !== "ai"}>
          <AIOverviewTab overview={aiOverview} onRequest={onRequestAIOverview} />
        </div>
      </div>
    </div>
  );
}