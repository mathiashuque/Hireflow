export type Theme = "light" | "dark";

export const THEME_STORAGE_KEY = "hireflow-theme";

const DARK_QUERY = "(prefers-color-scheme: dark)";
const listeners = new Set<() => void>();

/** Holds the choice for this visit when the browser blocks storage. */
let unsavedTheme: Theme | null = null;

function isTheme(value: string | null): value is Theme {
  return value === "light" || value === "dark";
}

/** The visitor's explicit choice, or `null` when there is none or storage is blocked. */
export function readStoredTheme(): Theme | null {
  try {
    const value = window.localStorage.getItem(THEME_STORAGE_KEY);
    return isTheme(value) ? value : null;
  } catch {
    return null;
  }
}

function chosenTheme(): Theme | null {
  return unsavedTheme ?? readStoredTheme();
}

/** The theme on screen now: the visitor's choice, else the system setting. */
export function resolveTheme(): Theme {
  return chosenTheme() ?? (window.matchMedia(DARK_QUERY).matches ? "dark" : "light");
}

/** Puts the visitor's choice on `<html>`, or removes it so the system setting applies. */
export function applyStoredTheme(): void {
  const theme = chosenTheme();
  if (theme) {
    document.documentElement.dataset.theme = theme;
  } else {
    delete document.documentElement.dataset.theme;
  }
}

export function setTheme(theme: Theme): void {
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    unsavedTheme = null;
  } catch {
    unsavedTheme = theme;
  }
  applyStoredTheme();
  listeners.forEach((listener) => listener());
}

/** Reports changes made here, in another tab, or in the system setting. */
export function subscribeTheme(listener: () => void): () => void {
  function handleStorage(event: StorageEvent) {
    if (event.key === THEME_STORAGE_KEY || event.key === null) {
      applyStoredTheme();
      listener();
    }
  }

  const system = window.matchMedia(DARK_QUERY);
  listeners.add(listener);
  window.addEventListener("storage", handleStorage);
  system.addEventListener("change", listener);

  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", handleStorage);
    system.removeEventListener("change", listener);
  };
}

/** Runs in `<head>` before the first paint, so a stored theme never flashes the other one. */
export const themeInitScript = `(function(){try{var t=localStorage.getItem("${THEME_STORAGE_KEY}");if(t==="light"||t==="dark")document.documentElement.setAttribute("data-theme",t)}catch(e){}})()`;
