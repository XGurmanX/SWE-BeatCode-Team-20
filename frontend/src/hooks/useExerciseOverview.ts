import { useEffect, useState } from "react";
import { apiFetch } from "../scripts/apiFetch";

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


export default function useExerciseOverview(unitId: string, lessonId: string, exerciseId: string, userId: string) {
    const [status, setStatus] = useState<"Running" | "Finished" | "Error">("Running");
    const [exerciseOverview, setExerciseOverview] = useState<ExerciseOverview | null>(null);

    useEffect(() => {
        async function load() {
            setStatus("Running");

            try {
                const data = await apiFetch<ExerciseOverviewResponse>(`/units/${unitId}/lessons/${lessonId}/exercises/${exerciseId}`, "GET", undefined, { "X-User-Id": userId });
                setExerciseOverview(data.problem);
                setStatus("Finished");
            } catch (err) {
                console.error(err);
                setStatus("Error");
            }
        }

        load();
    }, [unitId, lessonId, exerciseId, userId]);

    return { exerciseOverview, status };
}