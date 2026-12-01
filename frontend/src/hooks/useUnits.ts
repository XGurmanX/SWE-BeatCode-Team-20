import { useEffect, useState } from "react";
import { useBackend } from "./useBackend";
import type { Unit } from "../types/borrowed/data/unitType";
import type { UnitsResponse } from "../types/hooks/useUnitsTypes";


export default function useUnits() {
    const [status, setStatus] = useState<"Running" | "Finished" | "Error">("Running");
    const [units, setUnits] = useState<Unit[] | null>(null);
    const {backendFetch} = useBackend();

    useEffect(() => {
        async function load() {
            setStatus("Running");

            try {
                const data = await backendFetch<UnitsResponse>(`/api/learning-path`, "GET");
                setUnits(data.units);
                setStatus("Finished");
            } catch (err) {
                console.error(err);
                setStatus("Error");
            }
        }

        load();
    }, [backendFetch]);

    return { units, status };
}