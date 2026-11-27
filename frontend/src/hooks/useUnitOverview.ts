import type { UnitOverview } from "../types/borrowed/data/unitOverviewType";
import { useEffect, useState } from "react";
import { useBackend } from "./useBackend";


export default function useUnitOverview(unitId: string) {
    const [status, setStatus] = useState<"Running" | "Finished" | "Error">("Running");
    const [unitOverview, setUnitOverview] = useState<UnitOverview | null>(null);
    const {backendFetch} = useBackend();

    useEffect(() => {
        async function load() {
            setStatus("Running");

            try {
                const data = await backendFetch<UnitOverview>(`/api/units/${unitId}/overview`, "GET");
                setUnitOverview(data);
                setStatus("Finished");
            } catch (err) {
                console.error(err);
                setStatus("Error");
            }
        }

        load();
    }, [unitId, backendFetch]);

    return { unitOverview, status };
}