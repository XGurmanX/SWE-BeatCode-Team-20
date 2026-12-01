import { useEffect, useState } from "react";
import { useBackend } from "./useBackend";
import type { Unit } from "../types/borrowed/data/unitType";

export default function useUnit(unitId: string) {
    const [status, setStatus] = useState<"Running" | "Finished" | "Error">("Running");
    const [unit, setUnit] = useState<Unit | null>(null);
    const {backendFetch} = useBackend()

    useEffect(() => {
        async function load() {
            setStatus("Running");

            try {
                const data = await backendFetch<Unit>(`/api/units/${unitId}`, "GET");
                setUnit(data);
                setStatus("Finished");
            } catch (err) {
                console.error(err);
                setStatus("Error");
            }
        }

        load();
    }, [unitId, backendFetch]);

    return { unit, status };
}