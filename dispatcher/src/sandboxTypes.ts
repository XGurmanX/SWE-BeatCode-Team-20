enum Language {
    "javascript" = "js",
    "python" = "py",
    "c" = "c",
}

type Command = string[];
type UnitId = string;
type LessonId = string;
type QuestionId = string;
type CommandArgs = string[];

interface TestCase {
    testName: string;
    commandArgs: CommandArgs;
    expected: {
        exitCode?: number;
        stderr?: string;
        stdout?: any;
    };
}

interface TestCaseResultNoError {
    status: "pass" | "fail",
    testName: string;
    input: CommandArgs;
    actual: ContainerExecResult & {
        interpretedStdout: string | number;
    },
    expected: ContainerExecResult,
}

interface TestCaseResultError {
    status: "error",
    message: string,
}

type TestCaseResult = TestCaseResultNoError | TestCaseResultError;

interface LanguageExecutionData {
    image: string;
    filename: string;
    needsTmpfs?: boolean;
    setupCommands?: {
        workingDirectory: string;
        command: Command;
        failureMessage: string;
    }[];
    runCommand: {
        workingDirectory: string;
        command: Command;
    };
}

interface SandboxRunnerExecResultSuccess {
    status: "success";
    numTestCasesPassed: number;
    numTestCases: number;
    testCaseResults: TestCaseResult[];
}

interface SandboxRunnerExecResultGenericError {
    status: "unknownQuestionId" | "executionTimeout";
}

interface SandboxRunnerExecResultBuildError {
    status: "buildError";
    output: ContainerExecResult;
    failureMessage: string;
}

type SandboxRunnerExecResult = SandboxRunnerExecResultSuccess
    | SandboxRunnerExecResultBuildError
    | SandboxRunnerExecResultGenericError;

interface ContainerExecResult {
    exitCode?: number;
    stderr?: string;
    stdout?: string;
}

export { Language };

export type {
    Command,
    UnitId,
    LessonId,
    QuestionId,
    CommandArgs,
    TestCase,
    TestCaseResultNoError,
    TestCaseResultError,
    TestCaseResult,
    LanguageExecutionData,
    SandboxRunnerExecResultSuccess,
    SandboxRunnerExecResultGenericError,
    SandboxRunnerExecResultBuildError,
    SandboxRunnerExecResult,
    ContainerExecResult,
};
