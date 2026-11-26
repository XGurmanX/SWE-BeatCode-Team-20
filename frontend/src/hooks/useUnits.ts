import { useEffect, useState } from "react";
import type { Unit } from "../testData/reactFlowNodes";
import { useBackend } from "./useBackend";

export type UnitsResponse = {
    units: Unit[];
};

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