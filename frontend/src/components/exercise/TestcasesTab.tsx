import { useState } from "react";
import { CaseTabs, EmptyState, ValueBlock, Spinner } from "./PanelParts";
import useTestCases from "../../hooks/useTestCases";
import { useParams } from "react-router";



/** Shows the inputs of each test case, one parameter per box. */
export default function TestCasesTab() {
  const [selected, setSelected] = useState(0);
  const {unitId, lessonId, problemId} = useParams()
  const {testCases, state} = useTestCases({unitId, lessonId, problemId})

  if (state === "Running") return <Spinner />

  if (state == "Error") return <EmptyState>Error loading test cases.</EmptyState>

  if (testCases === null || testCases.length === 0) {
    return <EmptyState>No test cases for this problem yet.</EmptyState>;
  }

  const index = Math.min(selected, testCases.length - 1);
  const testCase = testCases[index];

  return (
    <div className="space-y-4">
      <CaseTabs cases={testCases} selectedIndex={index} onSelect={setSelected} />
      <div className="space-y-3">
          <ValueBlock key={`${testCase.testName}-input`} label={"Command Line Arguments"} value={testCase.commandArgs} />
          <ValueBlock key={`${testCase.testName}-output`} label={"Expected Output"} value={testCase.expected.stdout} />
      </div>
    </div>
  );
}