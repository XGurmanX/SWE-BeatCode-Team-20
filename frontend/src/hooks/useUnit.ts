import { useMemo } from "react";
import { mockUnitOverviews, mockUserLessonData } from "../testData/unitOverData";

export function useUnit(unitId: string, userId: string) {
  return useMemo(() => {
    const unit = mockUnitOverviews.find((u) => u.id === unitId);
    const progress = mockUserLessonData.filter((d) => d.userid === userId);
    return { unit, progress };
  }, [unitId, userId]);
}