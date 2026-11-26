import { useEffect, useState } from "react";
import { useBackend } from "./useBackend";
import type { Prerequisite } from "../testData/reactFlowNodes";

export type PrerequisitesResponse = {
    prerequisites: Prerequisite[];
};

export default function useUnits(userId: string) {
    const [status, setStatus] = useState<"Running" | "Finished" | "Error">("Running");
    const [prerequisites, setPrerequisites] = useState<Prerequisite[] | null>(null);
    const {backendFetch} = useBackend();

    useEffect(() => {
        async function load() {
            setStatus("Running");

            try {
                const data = await backendFetch<PrerequisitesResponse>(`/api/prerequisites`, "GET");
                setPrerequisites(data.prerequisites);
                setStatus("Finished");
            } catch (err) {
                console.error(err);
                setStatus("Error");
            }
        }

        load();
    }, [userId, backendFetch]);

    return { prerequisites, status };
}