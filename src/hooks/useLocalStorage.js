import { useEffect, useState } from "react";

export function useLocalStorage(key, initialValueOrFn) {
  const [state, setState] = useState(() => {
    try {
      const raw = localStorage.getItem(key);
      if (raw != null) return JSON.parse(raw);

      return typeof initialValueOrFn === "function"
        ? initialValueOrFn()
        : initialValueOrFn;
    } catch {
      return typeof initialValueOrFn === "function"
        ? initialValueOrFn()
        : initialValueOrFn;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(state));
    } catch {
      //
    }
  }, [key, state]);

  return [state, setState];
}
