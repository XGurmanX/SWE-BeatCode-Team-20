import { useCallback } from "react";
import type { SandboxRunnerExecResult } from "../../../dispatcher/src/sandboxTypes";
import { useBackend } from "./useBackend";
import { languageMap } from "./useDispatcherSubmit";

export default function useDispatcherRun(unitId: string, lessonId: string, problemId: string) {
  const { backendFetch } = useBackend();

  const runCode = useCallback(
    (code: string, language: string) => {
      const mappedLanguage = languageMap.get(language) ?? "js";

      return backendFetch<SandboxRunnerExecResult>("/dispatcher/run", "PUT", {
        unitId,
        lessonId,
        questionId: problemId,
        language: mappedLanguage,
        sourceCode: code,
      });
    },
    [backendFetch, problemId, unitId, lessonId]
  );

  return { runCode };
}