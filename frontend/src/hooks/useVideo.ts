import { useEffect, useState } from "react";
import { useApi } from "./useApi";

export type Video = {
    id: string,
    title: string
}

export default function useVideo(unitId: string | null, lessonId: string | null) {
    const [status, setStatus] = useState<"Running" | "Finished" | "Error">("Running");
    const [video, setVideo] = useState<Video | null>(null);
    const {apiFetch} = useApi();

    useEffect(() => {
        async function load() {
            setStatus("Running");

            try {
                const data = await apiFetch<Video>(`/units/${unitId}/lessons/${lessonId}/video`, "GET");
                setVideo(data);
                setStatus("Finished");
            } catch (err) {
                console.error(err);
                setStatus("Error");
            }
        }

        load();
    }, [apiFetch, unitId, lessonId]);

    return { video, status };
}