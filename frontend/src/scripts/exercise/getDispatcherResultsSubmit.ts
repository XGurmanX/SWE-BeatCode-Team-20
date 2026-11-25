import type { SandboxRunnerExecResult } from "../../../../dispatcher/src/sandboxTypes"
import { apiFetch } from "../apiFetch";

export default async function getDispatcherResultsSubmit(questionId: string, language: string, code: string ) {
        const data = await apiFetch<SandboxRunnerExecResult>("/dispatcher/submit", "PUT", {
            questionId,
            language: language,
            sourceCode: code,
        });

        return data;
}