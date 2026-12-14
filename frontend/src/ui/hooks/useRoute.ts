import { useSyncExternalStore } from "react";
import { parseRoute } from "@/core/route";
import { currentHash, onHashChange } from "@/io/location";

export function useRoute() {
  return parseRoute(useSyncExternalStore(onHashChange, currentHash));
}
