import { useEffect, useRef, useState } from "react";

/**
 * Counts how many times `value` has been switched *to*.
 * Re-rendering with the same value doesn't bump its count; changing to a value does.
 * Empty values are ignored entirely.
 */
export function useCallHistory(value: string): Record<string, number> {
  const lastValueRef = useRef<string | null>(null);
  const [counts, setCounts] = useState<Record<string, number>>({});

  useEffect(() => {
    if (!value || lastValueRef.current === value) {
      return;
    }

    lastValueRef.current = value;
    setCounts(current => ({ ...current, [value]: (current[value] ?? 0) + 1 }));
  }, [value]);

  return counts;
}
