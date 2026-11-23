import type { UnitOverview } from "../testData/unitOverData";
import { useEffect, useState } from "react";
import { apiFetch } from "../scripts/apiFetch";


export default function useUnitOverview(unitId: string, userId: string) {
    const [status, setStatus] = useState<"Running" | "Finished" | "Error">("Running");
    const [unitOverview, setUnitOverview] = useState<UnitOverview | null>(null);

    useEffect(() => {
        async function load() {
            setStatus("Running");

            try {
                const data = await apiFetch<UnitOverview>(`/units/unit-overview/${unitId}`, "GET", undefined, { "X-User-Id": userId });
                setUnitOverview(data);
                setStatus("Finished");
            } catch (err) {
                console.error(err);
                setStatus("Error");
            }
        }

        load();
    }, [unitId, userId]);

    return { unitOverview, status };
}