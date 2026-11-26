import { useEffect, useState } from "react";
import { useBackend } from "./useBackend";

export type Video = {
    id: string,
    title: string
}

export default function useVideo(unitId: string | null, lessonId: string | null) {
    const [status, setStatus] = useState<"Running" | "Finished" | "Error">("Running");
    const [video, setVideo] = useState<Video | null>(null);
    const {backendFetch} = useBackend();

    useEffect(() => {
        async function load() {
            setStatus("Running");

            try {
                const data = await backendFetch<Video>(`/api/units/${unitId}/lessons/${lessonId}/video`, "GET");
                setVideo(data);
                setStatus("Finished");
            } catch (err) {
                console.error(err);
                setStatus("Error");
            }
        }

        load();
    }, [backendFetch, unitId, lessonId]);

    return { video, status };
}