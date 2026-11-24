import { useEffect, useState } from "react";
import { useApi } from "./useApi";
import type { Unit } from "../testData/reactFlowNodes";

export default function useUnit(unitId: string) {
    const [status, setStatus] = useState<"Running" | "Finished" | "Error">("Running");
    const [unit, setUnit] = useState<Unit | null>(null);
    const {apiFetch} = useApi()

    useEffect(() => {
        async function load() {
            setStatus("Running");

            try {
                const data = await apiFetch<Unit>(`/units/${unitId}`, "GET");
                setUnit(data);
                setStatus("Finished");
            } catch (err) {
                console.error(err);
                setStatus("Error");
            }
        }

        load();
    }, [unitId, apiFetch]);

    return { unit, status };
}