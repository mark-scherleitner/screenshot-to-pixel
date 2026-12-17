import { useSyncExternalStore } from "react";
import { getAiConfig, subscribeAiConfig, type AiConfig } from "@/lib/ai";

/** Which AI dialog is open. A tiny store, so any view (task menu, palette, cards) can open one. */
type AiUiState = { settingsOpen: boolean; breakdownTaskId: string | null };

let state: AiUiState = { settingsOpen: false, breakdownTaskId: null };
const listeners = new Set<() => void>();

function set(next: AiUiState) {
  state = next;
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export const openAiSettings = () => set({ ...state, settingsOpen: true });
export const closeAiSettings = () => set({ ...state, settingsOpen: false });
export const openBreakdown = (taskId: string) => set({ ...state, breakdownTaskId: taskId });
export const closeBreakdown = () => set({ ...state, breakdownTaskId: null });

const SERVER_STATE: AiUiState = { settingsOpen: false, breakdownTaskId: null };

export function useAiUi(): AiUiState {
  return useSyncExternalStore(
    subscribe,
    () => state,
    () => SERVER_STATE,
  );
}

const SERVER_CONFIG: AiConfig = { key: "", model: "" };

export function useAiConfig(): AiConfig {
  return useSyncExternalStore(subscribeAiConfig, getAiConfig, () => SERVER_CONFIG);
}
