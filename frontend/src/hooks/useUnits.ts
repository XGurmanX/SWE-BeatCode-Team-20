import { useEffect, useState } from "react";
import type { Unit } from "../testData/reactFlowNodes";
import { useApi } from "./useApi";

export type UnitsResponse = {
    units: Unit[];
};

export default function useUnits() {
    const [status, setStatus] = useState<"Running" | "Finished" | "Error">("Running");
    const [units, setUnits] = useState<Unit[] | null>(null);
    const {apiFetch} = useApi();

    useEffect(() => {
        async function load() {
            setStatus("Running");

            try {
                const data = await apiFetch<UnitsResponse>(`/learning-path`, "GET");
                setUnits(data.units);
                setStatus("Finished");
            } catch (err) {
                console.error(err);
                setStatus("Error");
            }
        }

        load();
    }, [apiFetch]);

    return { units, status };
}