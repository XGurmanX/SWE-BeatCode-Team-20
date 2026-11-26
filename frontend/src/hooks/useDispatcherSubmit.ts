import { useCallback } from "react";
import type { SandboxRunnerExecResult } from "../../../dispatcher/src/sandboxTypes";
import { useBackend } from "./useBackend";

export default function useDispatcherSubmit(questionId: string, language: string) {
  const { backendFetch } = useBackend();

  const submitCode = useCallback(
    (code: string) =>
      backendFetch<SandboxRunnerExecResult>("/dispatcher/submit", "PUT", {
        questionId,
        language,
        sourceCode: code,
      }),
    [backendFetch, questionId, language]
  );

  return { submitCode };
}