import { useEffect, useState } from "react";
import { apiFetch } from "../scripts/apiFetch";
import type { Unit } from "../testData/reactFlowNodes";

export default function useUnit(unitId: string, userId: string) {
    const [status, setStatus] = useState<"Running" | "Finished" | "Error">("Running");
    const [unit, setUnit] = useState<Unit | null>(null);

    useEffect(() => {
        async function load() {
            setStatus("Running");

            try {
                const data = await apiFetch<Unit>(`/units/${unitId}`, "GET", undefined, { "X-User-Id": userId });
                setUnit(data);
                setStatus("Finished");
            } catch (err) {
                console.error(err);
                setStatus("Error");
            }
        }

        load();
    }, [unitId, userId]);

    return { unit, status };
}