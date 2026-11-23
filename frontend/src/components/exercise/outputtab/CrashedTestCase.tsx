import type { TestCaseResultNoError } from "../../../../../dispatcher/src/sandboxTypes"

interface CrashedTestCaseProps {
    result: TestCaseResultNoError
}

export default function CrashedTestCase({ result }: CrashedTestCaseProps) {
    const { testName, input, actual } = result;

    return (
        <div>
            <h3>{testName}</h3>
            <p>Runtime Error (exit code {actual.exitCode})</p>

            <div>
                <strong>Input:</strong>
                <pre>{JSON.stringify(input)}</pre>
            </div>

            {actual.stderr && (
                <div>
                    <strong>Error:</strong>
                    <pre>{actual.stderr}</pre>
                </div>
            )}

            {actual.interpretedStdout !== "" && (
                <div>
                    <strong>Output before crash:</strong>
                    <pre>{actual.interpretedStdout}</pre>
                </div>
            )}
        </div>
    );
}