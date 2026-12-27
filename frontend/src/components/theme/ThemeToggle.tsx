"use client";

import { useLayoutEffect, useSyncExternalStore } from "react";
import { applyStoredTheme, resolveTheme, setTheme, subscribeTheme, type Theme } from "@/lib/theme";
import { useI18n } from "@/i18n/LocaleProvider";

const serverTheme = (): Theme => "light";

/** Switches between light and dark. Until it is used, the site follows the system setting. */
export function ThemeToggle() {
  const { dict } = useI18n();
  const theme = useSyncExternalStore(subscribeTheme, resolveTheme, serverTheme);
  const isDark = theme === "dark";

  // Switching language can recreate <html>, which drops the attribute the head script set.
  useLayoutEffect(() => applyStoredTheme(), []);

  return (
    <button
      type="button"
      onClick={() => setTheme(isDark ? "light" : "dark")}
      aria-label={isDark ? dict.nav.switchToLight : dict.nav.switchToDark}
      className="inline-flex size-9 shrink-0 items-center justify-center rounded-lg text-text-secondary transition-colors hover:bg-surface-muted hover:text-text-primary"
    >
      <svg
        viewBox="0 0 24 24"
        width="18"
        height="18"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        {isDark ? (
          <>
            <circle cx="12" cy="12" r="4" />
            <path d="M12 3v1.5M12 19.5V21M3 12h1.5M19.5 12H21M5.6 5.6l1.1 1.1M17.3 17.3l1.1 1.1M5.6 18.4l1.1-1.1M17.3 6.7l1.1-1.1" />
          </>
        ) : (
          <path d="M20 14.2A8 8 0 0 1 9.8 4 8 8 0 1 0 20 14.2Z" />
        )}
      </svg>
    </button>
  );
}
