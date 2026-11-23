import { useState } from "react";
import { CaseTabs, EmptyState, ValueBlock } from "./PanelParts";
import type { TestCase } from "../../testData/exerciseTypes";

/** Shows the inputs of each test case, one parameter per box. */
export default function TestCasesTab({ testCases = [] }: { testCases?: TestCase[] }) {
  const [selected, setSelected] = useState(0);

  if (testCases.length === 0) {
    return <EmptyState>No test cases for this problem yet.</EmptyState>;
  }

  const index = Math.min(selected, testCases.length - 1);
  const testCase = testCases[index];

  return (
    <div className="space-y-4">
      <CaseTabs cases={testCases} selectedIndex={index} onSelect={setSelected} />
      <div className="space-y-3">
        {Object.entries(testCase.input).map(([name, value]) => (
          <ValueBlock key={name} label={`${name} =`} value={value} />
        ))}
      </div>
    </div>
  );
}