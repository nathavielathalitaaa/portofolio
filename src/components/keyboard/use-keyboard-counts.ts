"use client";

import { useCallback, useState } from "react";

export function useKeyboardCounts() {
  const [counts, setCounts] = useState<Record<string, number>>({});

  const recordPress = useCallback((skill: string) => {
    setCounts((prev) => ({
      ...prev,
      [skill]: (prev[skill] ?? 0) + 1,
    }));
  }, []);

  const total = Object.values(counts).reduce((sum, count) => sum + count, 0);

  return {
    counts,
    total,
    available: false,
    recordPress,
  };
}
