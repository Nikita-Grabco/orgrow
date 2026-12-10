import { useSyncExternalStore } from "react";

/** Emoji del avatar; vacío = iniciales. Se guarda en este dispositivo. */
export const AVATAR_STORAGE_KEY = "orgrow:avatar";
export const AVATAR_EMOJIS = [
  "🦊",
  "🐼",
  "🐱",
  "🐶",
  "🦉",
  "🐙",
  "🌱",
  "🔥",
  "⭐",
  "🚀",
  "🎧",
  "☕",
] as const;

const EVENT = "orgrow:avatar-change";

export function parseAvatar(value: string | null | undefined): string {
  return (AVATAR_EMOJIS as readonly string[]).includes(value ?? "") ? (value as string) : "";
}

function read(): string {
  try {
    return parseAvatar(window.localStorage.getItem(AVATAR_STORAGE_KEY));
  } catch {
    return "";
  }
}

export function setAvatar(emoji: string): void {
  try {
    if (emoji) window.localStorage.setItem(AVATAR_STORAGE_KEY, emoji);
    else window.localStorage.removeItem(AVATAR_STORAGE_KEY);
  } catch {
    /* el cambio vale solo hasta recargar */
  }
  window.dispatchEvent(new Event(EVENT));
}

function subscribe(callback: () => void): () => void {
  window.addEventListener(EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}

export function useAvatar(): string {
  return useSyncExternalStore(subscribe, read, () => "");
}
