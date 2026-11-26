import type { TestCaseResultNoError } from "../../../../../dispatcher/src/sandboxTypes";
import { ValueBlock } from "../../../components/exercise/PanelParts";

interface CrashedTestCaseProps {
    result: TestCaseResultNoError;
}

export default function CrashedTestCase({ result }: CrashedTestCaseProps) {
    const { testName, input, actual } = result;

    return (
        <div className="space-y-4">
            <div className="flex items-baseline gap-3">
                <h3 className="text-lg font-semibold text-red-400">Runtime Error</h3>
                <span className="text-sm text-muted">exit code {actual.exitCode}</span>
                {testName && <span className="ml-auto text-xs text-muted">{testName}</span>}
            </div>

            <ValueBlock label="Input" value={JSON.stringify(input)} />

            {actual.stderr && <ValueBlock label="Error" value={actual.stderr} tone="error" />}

            {actual.interpretedStdout !== "" && (
                <ValueBlock label="Output before crash" value={actual.interpretedStdout} />
            )}
        </div>
    );
}