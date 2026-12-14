"use client";

import { useSyncExternalStore } from "react";
import { Kbd } from "./kbd";

const noopSubscribe = () => () => {};

export function useIsMac() {
  return useSyncExternalStore(
    noopSubscribe,
    () => /Mac|iPhone|iPad/.test(navigator.platform),
    () => true,
  );
}

/** Platform modifier key: ⌘ on Apple devices, Ctrl elsewhere. */
export function ModKey() {
  return <Kbd>{useIsMac() ? "⌘" : "Ctrl"}</Kbd>;
}
