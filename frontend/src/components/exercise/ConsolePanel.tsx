import AIOverviewTab from "./AioverviewTab";
import OutputTab from "./OutputTab";
import TestCasesTab from "./TestcasesTab";
import type { AIOverview, ResultsTab, TestCase } from "../../testData/exerciseTypes";
import type { SandboxRunnerExecResult } from "../../testData/dispatcherAPITypes";

const TABS: { id: ResultsTab; label: string }[] = [
  { id: "testcases", label: "Test Cases" },
  { id: "output", label: "Output" },
  { id: "ai", label: "AI Overview" },
];

interface ConsolePanelProps {
  testCases?: TestCase[];
  dispatcherData: SandboxRunnerExecResult | null;
  runState: string;
  aiOverview?: AIOverview | null;
  onRequestAIOverview?: () => void;
  activeTab: ResultsTab;
  onTabChange: (tab: ResultsTab) => void;
}

/** Console panel under the editor: Test Cases / Output / AI Overview. */
export default function ConsolePanel({
  testCases = [],
  dispatcherData,
  runState,
  aiOverview,
  onRequestAIOverview,
  activeTab,
  onTabChange,
}: ConsolePanelProps) {
  return (
    <div className="flex h-full flex-col overflow-hidden rounded-lg border border-border bg-surface">
      <div role="tablist" aria-label="Console" className="flex h-10 shrink-0 items-stretch gap-1 border-b border-border px-2">
        {TABS.map((t) => {
          const selected = t.id === activeTab;
          return (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => onTabChange(t.id)}
              className={`relative px-3 text-sm font-medium transition-colors ${
                selected ? "text-text" : "text-muted hover:text-text"
              }`}
            >
              {t.label}
              {selected && <span className="absolute inset-x-2 bottom-0 h-0.5 rounded-full bg-primary" />}
            </button>
          );
        })}
      </div>

      <div role="tabpanel" className="scrollbar-themed min-h-0 flex-1 overflow-y-auto p-4">
        <div className="h-full" hidden={activeTab !== "testcases"}>
          <TestCasesTab testCases={testCases} />
        </div>
        <div className="h-full" hidden={activeTab !== "output"}>
          <OutputTab dispatcherData={dispatcherData} runState={runState} />
        </div>
        <div className="h-full" hidden={activeTab !== "ai"}>
          <AIOverviewTab overview={aiOverview} onRequest={onRequestAIOverview} />
        </div>
      </div>
    </div>
  );
}