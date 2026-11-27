import type {
    SandboxRunnerExecResultBuildError,
    SandboxRunnerExecResultGenericError,
} from "../../../../../dispatcher/src/sandboxTypes";
import { EmptyState, ValueBlock } from "../../../components/exercise/PanelParts";

interface RunFailureProps {
    result: SandboxRunnerExecResultBuildError | SandboxRunnerExecResultGenericError;
}

export default function RunFailure({ result }: RunFailureProps) {
    switch (result.status) {
        case "buildError":
            return (
                <div className="space-y-4">
                    <div className="flex items-baseline gap-3">
                        <h3 className="text-lg font-semibold text-red-400">Compile Error</h3>
                        {result.output.exitCode !== undefined && (
                            <span className="text-sm text-muted">exit code {result.output.exitCode}</span>
                        )}
                    </div>

                    {result.failureMessage && (
                        <p className="text-sm text-muted">{result.failureMessage}</p>
                    )}

                    {result.output.stderr && (
                        <ValueBlock label="stderr" value={result.output.stderr} tone="error" />
                    )}
                    {result.output.stdout && <ValueBlock label="stdout" value={result.output.stdout} />}
                </div>
            );

        case "executionTimeout":
            return (
                <EmptyState>
                    <p className="text-lg font-semibold text-red-400">Time Limit Exceeded</p>
                    <p>Your code took too long to run.</p>
                </EmptyState>
            );

        case "unknownQuestionId":
            return (
                <EmptyState>
                    <p className="text-lg font-semibold text-red-400">Something went wrong</p>
                    <p>We couldn't find this question. Please try again later.</p>
                </EmptyState>
            );
    }
}