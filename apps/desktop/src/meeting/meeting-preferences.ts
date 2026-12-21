import type { PlaybackLevel } from "@openmeet/media";

export function playbackKey(origin: string | null, userId: string | null, cardId: string): string {
  return "openmeet.playback." + JSON.stringify([origin, userId, cardId]);
}

export function readPlayback(key: string): PlaybackLevel | undefined {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(key) ?? "null");
    if (
      saved !== null &&
      typeof saved === "object" &&
      "heard" in saved &&
      typeof saved.heard === "boolean" &&
      "volume" in saved &&
      typeof saved.volume === "number" &&
      Number.isFinite(saved.volume) &&
      saved.volume >= 0 &&
      saved.volume <= 1
    ) {
      return { heard: saved.heard, volume: saved.volume };
    }
  } catch {
    // A blocked or invalid local store uses the default playback level.
  }
  return undefined;
}

export function savePlayback(key: string, level: PlaybackLevel): void {
  try {
    localStorage.setItem(key, JSON.stringify(level));
  } catch {
    // The in-memory choice still holds for this window.
  }
}

const BLUR_ENABLED_KEY = "openmeet.blurEnabled";

export function storedBlurEnabled(): boolean {
  try {
    return localStorage.getItem(BLUR_ENABLED_KEY) === "1";
  } catch {
    return false;
  }
}

export function saveBlurEnabled(enabled: boolean): void {
  try {
    localStorage.setItem(BLUR_ENABLED_KEY, enabled ? "1" : "0");
  } catch {
    // The in-memory choice still holds for this window.
  }
}
