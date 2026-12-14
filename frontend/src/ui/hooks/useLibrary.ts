import { useEffect, useState } from "react";
import { loadLibrary, saveLibrary } from "@/io/storage";

export function useLibrary() {
  const [library, setLibrary] = useState(loadLibrary);

  useEffect(() => saveLibrary(library), [library]);

  return [library, setLibrary] as const;
}
