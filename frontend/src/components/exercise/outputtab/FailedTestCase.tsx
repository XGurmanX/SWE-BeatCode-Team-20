import type { TestCaseResultNoError } from "../../../../../dispatcher/src/sandboxTypes"

interface FailedTestCaseProps {
    result: TestCaseResultNoError
}

export default function FailedTestCase({result}: FailedTestCaseProps) {
    const { testName, input, expected, actual } = result;

    return (
        <div>
            <h3>{testName}</h3>
            <h3>Failed</h3>

            <div>
                <strong>Input:</strong>
                <pre>{JSON.stringify(input)}</pre>
            </div>

            <div>
                <strong>Expected:</strong>
                <pre>{expected.stdout ?? "(not checked)"}</pre>
            </div>

            <div>
                <strong>Actual:</strong>
                <pre>{actual.interpretedStdout}</pre>
            </div>
        </div>
    );
}