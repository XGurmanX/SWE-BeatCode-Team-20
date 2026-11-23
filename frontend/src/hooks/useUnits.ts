import { useEffect, useState } from "react";
import { apiFetch } from "../scripts/apiFetch";
import type { Unit } from "../testData/reactFlowNodes";

export type UnitsResponse = {
    units: Unit[];
};

export default function useUnits(userId: string) {
    const [status, setStatus] = useState<"Running" | "Finished" | "Error">("Running");
    const [units, setUnits] = useState<Unit[] | null>(null);

    useEffect(() => {
        async function load() {
            setStatus("Running");

            try {
                const data = await apiFetch<UnitsResponse>(`/learning-path`, "GET", undefined, { "X-User-Id": userId });
                setUnits(data.units);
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