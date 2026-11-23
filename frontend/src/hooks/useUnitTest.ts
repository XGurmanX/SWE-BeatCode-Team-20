// import { useMemo } from "react";
// import { mockUnitOverview, mockUserLessonData } from "../testData/unitOverData";

// //Nothing here works anymore. It's not supposed to. I'll probably delete this. Probably...
// export function useUnitTest(unitId: string, userId: string) {
//   return useMemo(() => {
//     const unit = mockUnitOverview;
//     const progress = mockUserLessonData.filter((d) => d.userid === userId);
//     return { unit, progress };
//   }, [userId]);
// }