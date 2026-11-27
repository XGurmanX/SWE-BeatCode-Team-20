import { useCallback } from "react";
import type { SandboxRunnerExecResult } from "../../../dispatcher/src/sandboxTypes";
import { useBackend } from "./useBackend";

export const languageMap = new Map<string, string>([
  ["python", "py"],
  ["javascript", "js"],
  ["c", "c"]
])


export default function useDispatcherSubmit(unitId: string, lessonId: string, problemId: string) {
  const { backendFetch } = useBackend();

  const submitCode = useCallback(
    (code: string, language: string) => {
      const mappedLanguage = languageMap.get(language) ?? "js";

      return backendFetch<SandboxRunnerExecResult>("/dispatcher/submit", "PUT", {
        unitId,
        lessonId,
        questionId: problemId,
        language: mappedLanguage,
        sourceCode: code,
      });
    },
    [backendFetch, problemId, unitId, lessonId]
  );

  return { submitCode };
}