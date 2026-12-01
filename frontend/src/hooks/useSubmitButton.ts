import { useCallback, useRef } from "react";
import useDispatcherSubmit from "./useDispatcherSubmit";
import type { UseSubmitButtonOptions } from "../types/hooks/useSubmitButtonTypes";


export function useSubmitButton({
  unitId,
  lessonId,
  problemId,
  setRunState,
  onResult,
  setActiveTab,
  runTab,
}: UseSubmitButtonOptions) {
  const { submitCode } = useDispatcherSubmit(unitId, lessonId, problemId);
  const latestRun = useRef(0);

  const handleSubmit = useCallback(
    async (code: string, language: string) => {
      const runId = ++latestRun.current;
      setRunState("submitting");
      setActiveTab(runTab);

      try {
        const data = await submitCode(code, language);
        if (runId !== latestRun.current) return;
        onResult(data);
        setRunState("done");
      } catch (err) {
        if (runId !== latestRun.current) return;
        console.error(err);
        setRunState("requestError");
      }
    },
    [submitCode, setRunState, onResult, setActiveTab, runTab]
  );

  return { handleSubmit };
}