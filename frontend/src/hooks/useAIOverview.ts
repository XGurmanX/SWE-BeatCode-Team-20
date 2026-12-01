import { useCallback } from "react";
import { useBackend } from "./useBackend";
import type { AIOverview } from "../types/borrowed/data/aiOverviewTypes";

interface UseAiOverviewProps {
    "unitId": string,
    "lessonId": string,
    "problemId": string,
}


interface RunAIOverviewProps {
    "language": string,
    "code": string
}


export default function useAIOverview({unitId, lessonId, problemId}: UseAiOverviewProps) {
    const {backendFetch} = useBackend()

    const runAIOverview = useCallback(({language, code}: RunAIOverviewProps)=>
        backendFetch<AIOverview>("/api/ai/feedback", "POST", {
            unitId, lessonId, problemId: Number(problemId), code, language
        }), [backendFetch, unitId, lessonId, problemId, ]);

    return {runAIOverview}
}