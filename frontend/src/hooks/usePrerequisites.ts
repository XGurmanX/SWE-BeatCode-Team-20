import { useEffect, useState } from "react";
import { apiFetch } from "../scripts/apiFetch";
import type { Prerequisite } from "../testData/reactFlowNodes";

export type PrerequisitesResponse = {
    prerequisites: Prerequisite[];
};

export default function useUnits(userId: string) {
    const [status, setStatus] = useState<"Running" | "Finished" | "Error">("Running");
    const [prerequisites, setPrerequisites] = useState<Prerequisite[] | null>(null);

    useEffect(() => {
        async function load() {
            setStatus("Running");

            try {
                const data = await apiFetch<PrerequisitesResponse>(`/prerequisites`, "GET", undefined, { "X-User-Id": userId });
                setPrerequisites(data.prerequisites);
                setStatus("Finished");
            } catch (err) {
                console.error(err);
                setStatus("Error");
            }
        }

        load();
    }, [userId]);

    return { prerequisites, status };
}