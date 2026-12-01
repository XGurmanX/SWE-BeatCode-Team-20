import type { TestCaseResultError } from "../../../../../dispatcher/src/sandboxTypes";
import { ValueBlock } from "../../../components/exercise/PanelParts";

interface ErrorTestResultProps {
    result: TestCaseResultError;
}

export default function ErrorTestResult({ result }: ErrorTestResultProps) {
    const { status, message } = result;

    return (
        <div className="space-y-4">
            <h3 className="text-lg font-semibold text-red-400">{status}</h3>
            <ValueBlock label="Message" value={message} tone="error" />
        </div>
    );
}