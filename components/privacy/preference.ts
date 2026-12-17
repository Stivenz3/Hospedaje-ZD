import { stopAnalytics } from "@/lib/analytics";

const storageKey = "hzd-analytics-consent-v1";
type Choice = "accepted" | "rejected";
type Preference = Choice | "unset" | "pending";

let preference: Preference = "pending";
let memoryFallback: Choice | undefined;
const listeners = new Set<() => void>();

function parse(value: string | null): Choice | undefined {
  return value === "accepted" || value === "rejected" ? value : undefined;
}

function read(): Preference {
  let fallback = memoryFallback;
  let saved: Choice | undefined;
  if (!fallback) {
    try {
      fallback = parse(window.sessionStorage.getItem(storageKey));
    } catch { /* session storage unavailable */ }
  }
  try {
    saved = parse(window.localStorage.getItem(storageKey));
  } catch { /* only the tab-local choice is available */ }
  // A stale fallback must not restore acceptance after a withdrawal.
  if (fallback === "rejected" || saved === "rejected") return "rejected";
  return fallback ?? saved ?? "unset";
}

function update(next: Preference) {
  if (preference === next) return;
  const withdrawn = preference === "accepted" && next !== "accepted";
  preference = next;
  let reload = false;
  if (withdrawn) {
    try {
      reload = stopAnalytics();
    } catch {
      // Tear down SDKs even if their cleanup fails (for example, blocked cookies).
      reload = true;
    }
  }
  listeners.forEach((listener) => listener());
  if (reload) window.location.reload();
}

function sync() {
  update(read());
}

function onStorage(event: StorageEvent) {
  if (event.key !== storageKey && event.key !== null) return;
  try {
    if (event.storageArea !== window.localStorage) return;
  } catch { return; }
  sync();
}

export function subscribePreference(listener: () => void) {
  if (!listeners.size) {
    window.addEventListener("storage", onStorage);
    window.addEventListener("pageshow", sync);
  }
  listeners.add(listener);
  sync();
  return () => {
    listeners.delete(listener);
    if (!listeners.size) {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("pageshow", sync);
    }
  };
}

export const getPreference = () => preference;
export const getServerPreference = (): Preference => "pending";

export function setPreference(choice: Choice) {
  try {
    window.localStorage.setItem(storageKey, choice);
    memoryFallback = undefined;
    try {
      window.sessionStorage.removeItem(storageKey);
    } catch { /* session storage unavailable */ }
  } catch {
    memoryFallback = choice;
    try {
      window.sessionStorage.setItem(storageKey, choice);
    } catch { /* the choice still applies in this document */ }
  }
  update(choice);
}
