import type { TestCaseResultNoError } from "../../../../../dispatcher/src/sandboxTypes";
import { ValueBlock } from "../../../components/exercise/PanelParts";

interface FailedTestCaseProps {
    result: TestCaseResultNoError;
}

export default function FailedTestCase({ result }: FailedTestCaseProps) {
    const { testName, input, expected, actual } = result;

    return (
        <div className="space-y-4">
            <div className="flex items-baseline gap-3">
                <h3 className="text-lg font-semibold text-red-400">Wrong Answer</h3>
                {testName && <span className="ml-auto text-xs text-muted">{testName}</span>}
            </div>

            <ValueBlock label="Input" value={JSON.stringify(input)} />
            <ValueBlock label="Output" value={actual.interpretedStdout} tone="error" />
            <ValueBlock label="Expected" value={expected.stdout ?? "(not checked)"} />
        </div>
    );
}
