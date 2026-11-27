import { useCallback, useRef, type Dispatch, type SetStateAction } from "react";
import type { SandboxRunnerExecResult } from "../../../dispatcher/src/sandboxTypes";
import useDispatcherSubmit from "./useDispatcherSubmit";
import type { ProblemPageExecuteState } from "../pages/lesson/Problem";
import type { ResultsTab } from "../testData/exerciseTypes";


type UseSubmitButtonOptions = {
  unitId: string;
  lessonId: string;
  problemId: string;
  setRunState: Dispatch<SetStateAction<ProblemPageExecuteState>>;
  onResult: (data: SandboxRunnerExecResult) => void;
  setActiveTab: Dispatch<SetStateAction<ResultsTab>>;
  runTab: ResultsTab;
};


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