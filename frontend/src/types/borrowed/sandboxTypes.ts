//Kind of hacky but this let's me import/define the types here and use theme elsewhere
import type {
    SandboxRunnerExecResultBuildError,
    SandboxRunnerExecResultGenericError,
    SandboxRunnerExecResult,
} from "../../../../dispatcher/src/sandboxTypes";

export type {SandboxRunnerExecResultBuildError}
export type {SandboxRunnerExecResultGenericError}
export type {SandboxRunnerExecResult}