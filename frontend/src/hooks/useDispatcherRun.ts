import { useCallback } from "react";
import type { SandboxRunnerExecResult } from "../../../dispatcher/src/sandboxTypes";
import { useBackend } from "./useBackend";

export default function useDispatcherRun(questionId: string, language: string) {
  const { backendFetch } = useBackend();

  const runCode = useCallback(
    (code: string) =>
      backendFetch<SandboxRunnerExecResult>("/dispatcher/run", "PUT", {
        questionId,
        language,
        sourceCode: code,
      }),
    [backendFetch, questionId, language]
  );

  return { runCode };
}