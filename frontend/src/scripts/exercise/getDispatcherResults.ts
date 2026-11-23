import type { SandboxRunnerExecResult } from "../../../../dispatcher/src/sandboxTypes"
import { apiFetch } from "../apiFetch";

export default async function getDispatcherResults(questionId: string, language: string, code: string ) {
        const data = await apiFetch<SandboxRunnerExecResult>("/dispatcher/run", "PUT", {
            questionId,
            language: language,
            sourceCode: code,
        });

        return data;
}