export const MSW_ERROR_FLAGS = {
  exercises: "exercises",
  muscleGroups: "muscle-groups",
} as const;

export type MswErrorFlag = (typeof MSW_ERROR_FLAGS)[keyof typeof MSW_ERROR_FLAGS];

// Global, mutable: set a key to make that endpoint return a 500. Delete it to restore normal responses.
export const mswErrorFlags: Partial<Record<MswErrorFlag, true>> = {};
