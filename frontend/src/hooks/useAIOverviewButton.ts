import { useCallback, useRef, type Dispatch, type SetStateAction } from "react";
import type { ProblemPageReviewState } from "../pages/lesson/Problem";
import type { ResultsTab } from "../testData/exerciseTypes";
import type { AIOverview } from "./useAIOverview";
import useAIOverview from "./useAIOverview";

interface UseAiOverviewButtonProps {
    unitId: string;
    lessonId: string;
    problemId: string;
    setRunState: Dispatch<SetStateAction<ProblemPageReviewState>>;
    onResult: (data: AIOverview) => void;
    setActiveTab: Dispatch<SetStateAction<ResultsTab>>;
    runTab: ResultsTab;
};

export default function useAIOverviewButton({unitId, lessonId, problemId, setRunState, onResult, setActiveTab, runTab}: UseAiOverviewButtonProps) {
    const {runAIOverview} = useAIOverview({unitId, lessonId, problemId})
    const latestRun = useRef(0)

    const handleAIOverview = useCallback(async (code: string, language: string) => {
        const runId = ++latestRun.current
        setRunState("reviewing")
        setActiveTab(runTab)

        if (code === null || code === undefined || code === "") {
            setRunState("noCode")
            return
        }
        
        try {
            const data = await runAIOverview({language, code})
            if (runId !== latestRun.current) return;
            onResult(data)
            setRunState("done")
        } catch (err) {
            if (runId !== latestRun.current) return;
            console.error(err)
            setRunState("requestError")
        }
    }, [setRunState, onResult, setActiveTab, runTab, runAIOverview])

    return {handleAIOverview}
}