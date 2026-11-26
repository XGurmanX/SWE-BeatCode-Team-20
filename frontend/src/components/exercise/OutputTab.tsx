import { useState } from "react";
import { CaseTabs, EmptyState, Spinner, ValueBlock } from "./PanelParts";
import type { TestCase, TestResult } from "../../testData/exerciseTypes";

interface OutputTabProps {
  testCases?: TestCase[];
  results?: TestResult[] | null;
  isRunning?: boolean;
}

/** Shows what the user's code returned for each test case vs. what was expected. */
export default function OutputTab({ testCases = [], results, isRunning = false }: OutputTabProps) {
  const [selected, setSelected] = useState(0);

  if (isRunning) {
    return (
      <EmptyState>
        <span className="flex items-center gap-2">
          <Spinner /> Running your code…
        </span>
      </EmptyState>
    );
  }

  // Pair each result with its test case, keeping test case order.
  const byId = new Map((results ?? []).map((r) => [r.testCaseId, r]));
  const rows = testCases.flatMap((testCase) => {
    const result = byId.get(testCase.id);
    return result ? [{ testCase, result }] : [];
  });

  if (rows.length === 0) {
    return <EmptyState>Run your code to see its output here.</EmptyState>;
  }

  const passed = rows.filter((r) => r.result.status === "passed").length;
  const allPassed = passed === rows.length;
  const hasError = rows.some((r) => r.result.status === "error");
  const verdict = allPassed ? "Accepted" : hasError ? "Runtime Error" : "Wrong Answer";

  const index = Math.min(selected, rows.length - 1);
  const { testCase, result } = rows[index];

  return (
    <div className="space-y-4">
      <div className="flex items-baseline gap-3">
        <h3 className={`text-lg font-semibold ${allPassed ? "text-success" : "text-red-400"}`}>{verdict}</h3>
        <span className="text-sm text-muted">
          {passed} / {rows.length} passed
        </span>
      </div>

      <CaseTabs
        cases={rows.map((r) => r.testCase)}
        statuses={rows.map((r) => r.result.status)}
        selectedIndex={index}
        onSelect={setSelected}
      />

      <div className="space-y-3">
        {result.status === "error" ? (
          <ValueBlock label="Error" value={result.error} tone="error" />
        ) : (
          <>
            <ValueBlock
              label="Output"
              value={result.output}
              tone={result.status === "failed" ? "error" : "default"}
            />
            <ValueBlock label="Expected" value={testCase.expected} />
          </>
        )}
        {result.stdout && <ValueBlock label="Stdout" value={result.stdout} />}
        {result.runtimeMs != null && <p className="text-xs text-muted">Runtime: {result.runtimeMs} ms</p>}
      </div>
    </div>
  );
}