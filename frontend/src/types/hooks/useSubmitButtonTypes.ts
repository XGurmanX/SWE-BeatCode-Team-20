import type { Dispatch, SetStateAction } from "react";
import type { SandboxRunnerExecResult } from "../borrowed/sandboxTypes";
import type { ProblemPageExecuteState } from "../pages/problemPageTypes";
import type { ResultsTab } from "../components/exercise/consolePanelTypes";


export type UseSubmitButtonOptions = {
  unitId: string;
  lessonId: string;
  problemId: string;
  setRunState: Dispatch<SetStateAction<ProblemPageExecuteState>>;
  onResult: (data: SandboxRunnerExecResult) => void;
  setActiveTab: Dispatch<SetStateAction<ResultsTab>>;
  runTab: ResultsTab;
};