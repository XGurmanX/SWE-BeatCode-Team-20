import type { TestCaseResultError } from "../../../../../dispatcher/src/sandboxTypes"

interface ErrorTestResultProps {
    result: TestCaseResultError
}

export default function ErrorTestResult({result}: ErrorTestResultProps) {
    const {status, message} = result

    return (
        <div>
            <h3>{status}</h3>

            <div>
                <strong>Message:</strong>
                <pre>{message}</pre>
            </div>
        </div>
    );
}