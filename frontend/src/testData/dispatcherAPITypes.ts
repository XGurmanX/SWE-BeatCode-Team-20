// type CommandArgs = string[];

// interface TestCaseResultNoError {
//     status: "pass" | "fail",
//     testName: string;
//     input: CommandArgs;
//     actual: ContainerExecResult & {
//         interpretedStdout: string | number;
//     },
//     expected: ContainerExecResult,
// }

// interface TestCaseResultError {
//     status: "error",
//     message: string,
// }

// type TestCaseResult = TestCaseResultNoError | TestCaseResultError;

// interface SandboxRunnerExecResultSuccess {
//     status: "success";
//     numTestCasesPassed: number;
//     numTestCases: number;
//     testCaseResults: TestCaseResult[];
// }

// interface SandboxRunnerExecResultGenericError {
//     status: "unknownQuestionId" | "executionTimeout";
// }

// interface SandboxRunnerExecResultBuildError {
//     status: "buildError";
//     output: ContainerExecResult;
//     failureMessage: string;
// }

// type SandboxRunnerExecResult = SandboxRunnerExecResultSuccess
//     | SandboxRunnerExecResultBuildError
//     | SandboxRunnerExecResultGenericError;

// interface ContainerExecResult {
//     exitCode?: number;
//     stderr?: string;
//     stdout?: string;
// }

// export type {
//     SandboxRunnerExecResult,
// }