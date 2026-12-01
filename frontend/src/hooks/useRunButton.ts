import useDispatcherRun from "./useDispatcherRun";
import { useRef, useCallback } from "react";
import type { UseRunButtonOptions } from "../types/hooks/useRunButtonTypes";


export function useRunButton({
  unitId,
  lessonId,
  problemId,
  setRunState,
  onResult,
  setActiveTab,
  runTab,
}: UseRunButtonOptions) {
  const { runCode } = useDispatcherRun(unitId, lessonId, problemId);
  const latestRun = useRef(0);

  const handleRun = useCallback(
    async (code: string, language: string) => {
      const runId = ++latestRun.current;
      setRunState("running");
      setActiveTab(runTab);

      try {
        const data = await runCode(code, language);
        if (runId !== latestRun.current) return;
        onResult(data);
        setRunState("done");
      } catch (err) {
        if (runId !== latestRun.current) return;
        console.error(err);
        setRunState("requestError");
      }
    },
    [runCode, setRunState, onResult, setActiveTab, runTab]
  );

  return { handleRun };
}