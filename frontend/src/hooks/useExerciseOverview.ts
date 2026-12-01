import { useEffect, useState } from "react";
import { useBackend } from "./useBackend";
import type { ExerciseOverview } from "../types/borrowed/data/exerciseOverviewTypes";
import type { ExerciseOverviewResponse } from "../types/hooks/useExerciseOverviewTypes";


export default function useExerciseOverview(unitId: string, lessonId: string, exerciseId: string) {
    const [status, setStatus] = useState<"Running" | "Finished" | "Error">("Running");
    const [exerciseOverview, setExerciseOverview] = useState<ExerciseOverview | null>(null);
    const {backendFetch} = useBackend();

    useEffect(() => {
        async function load() {
            setStatus("Running");

            try {
                const data = await backendFetch<ExerciseOverviewResponse>(`/api/units/${unitId}/lessons/${lessonId}/exercises/${exerciseId}`, "GET");
                setExerciseOverview(data.problem);
                setStatus("Finished");
            } catch (err) {
                console.error(err);
                setStatus("Error");
            }
        }

        load();
    }, [unitId, lessonId, exerciseId, backendFetch]);

    return { exerciseOverview, status };
}