import type { UnitOverview } from "../testData/unitOverData";
import { useEffect, useState } from "react";
import { useApi } from "./useApi";


export default function useUnitOverview(unitId: string) {
    const [status, setStatus] = useState<"Running" | "Finished" | "Error">("Running");
    const [unitOverview, setUnitOverview] = useState<UnitOverview | null>(null);
    const {apiFetch} = useApi();

    useEffect(() => {
        async function load() {
            setStatus("Running");

            try {
                const data = await apiFetch<UnitOverview>(`/units/${unitId}/overview`, "GET");
                setUnitOverview(data);
                setStatus("Finished");
            } catch (err) {
                console.error(err);
                setStatus("Error");
            }
        }

        load();
    }, [unitId, apiFetch]);

    return { unitOverview, status };
}