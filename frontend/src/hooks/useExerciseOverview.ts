import { useEffect, useState } from "react";
import { useApi } from "./useApi";

export type ExerciseOverviewResponse = {
    problem: ExerciseOverview //Yeah Gurman and I used different names but whatever
}

export type ExerciseOverview = {
    number: number,
    title: string,
    difficulty: Difficulty,
    tags: string[],
    description: string,
    examples: ExerciseSample[],
    constraints: string[]
}

export type Difficulty = "Easy" | "Medium" | "Hard"

export type ExerciseSample = {
    input: string,
    output: string,
    explanation?: string
}


export default function useExerciseOverview(unitId: string, lessonId: string, exerciseId: string) {
    const [status, setStatus] = useState<"Running" | "Finished" | "Error">("Running");
    const [exerciseOverview, setExerciseOverview] = useState<ExerciseOverview | null>(null);
    const {apiFetch} = useApi();

    useEffect(() => {
        async function load() {
            setStatus("Running");

            try {
                const data = await apiFetch<ExerciseOverviewResponse>(`/units/${unitId}/lessons/${lessonId}/exercises/${exerciseId}`, "GET");
                setExerciseOverview(data.problem);
                setStatus("Finished");
            } catch (err) {
                console.error(err);
                setStatus("Error");
            }
        }

        load();
    }, [unitId, lessonId, exerciseId, apiFetch]);

    return { exerciseOverview, status };
}