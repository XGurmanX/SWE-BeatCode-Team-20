import { useEffect, useState } from "react";
import { apiFetch } from "../scripts/apiFetch";
import type { Unit } from "../testData/reactFlowNodes";

export default function useUnits() {
    const [status, setStatus] = useState<"Running" | "Finished" | "Error">("Running");
    const [units, setUnits] = useState<Unit[] | null>(null);

    useEffect(() => {
        async function load() {
            setStatus("Running");

            try {
                const data = await apiFetch<Unit[]>(`/units`);
                setUnits(data);
                setStatus("Finished");
            } catch (err) {
                console.error(err);
                setStatus("Error");
            }
        }

        load();
    }, []);

    return { units, status };
}