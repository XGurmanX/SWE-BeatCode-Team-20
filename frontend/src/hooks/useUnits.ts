import { useEffect, useState } from "react";
import { apiFetch } from "../scripts/apiFetch";
import type { Unit } from "../testData/reactFlowNodes";

export default function useUnits(userId: string) {
    const [status, setStatus] = useState<"Running" | "Finished" | "Error">("Running");
    const [units, setUnits] = useState<Unit[] | null>(null);

    useEffect(() => {
        async function load() {
            setStatus("Running");

            try {
                const data = await apiFetch<Unit[]>(`/units`, "GET", undefined, { "X-User-Id": userId });
                setUnits(data);
                setStatus("Finished");
            } catch (err) {
                console.error(err);
                setStatus("Error");
            }
        }

        load();
    }, [userId]);

    return { units, status };
}