import type {
    SandboxRunnerExecResultBuildError,
    SandboxRunnerExecResultGenericError,
} from "../../../../../dispatcher/src/sandboxTypes"

interface RunFailureProps {
    result: SandboxRunnerExecResultBuildError | SandboxRunnerExecResultGenericError
}

export default function RunFailure({ result }: RunFailureProps) {
    switch (result.status) {
        case "buildError":
            return (
                <div>
                    <h3>Build Error</h3>
                    <p>{result.failureMessage}</p>
                    {result.output.stderr && <pre>{result.output.stderr}</pre>}
                    {result.output.stdout && <pre>{result.output.stdout}</pre>}
                    {result.output.exitCode !== undefined && (
                        <p>Exit code: {result.output.exitCode}</p>
                    )}
                </div>
            );

        case "executionTimeout":
            return (
                <div>
                    <h3>Time Limit Exceeded</h3>
                    <p>Your code took too long to run.</p>
                </div>
            );

        case "unknownQuestionId":
            return (
                <div>
                    <h3>Something went wrong</h3>
                    <p>We couldn't find this question. Please try again later.</p>
                </div>
            );
    }
}