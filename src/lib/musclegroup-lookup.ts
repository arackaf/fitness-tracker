import { useMemo } from "react";

import type { MuscleGroup } from "@/data/types";

export function useMuscleGroupLookup(muscleGroups: MuscleGroup[]) {
  return useMemo(() => {
    return new Map(muscleGroups.map(group => [group.id, group]));
  }, [muscleGroups]);
}
