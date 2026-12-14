import { useEffect, useState } from "react";

/** Loads something again whenever the key changes, keeping the old value meanwhile. */
export function useLoad<T>(key: string, load: () => Promise<T>): T | undefined {
  const [value, setValue] = useState<T>();

  useEffect(() => {
    let outdated = false;
    load().then((loaded) => {
      if (!outdated) setValue(() => loaded);
    });
    return () => {
      outdated = true;
    };
  }, [key]);

  return value;
}
