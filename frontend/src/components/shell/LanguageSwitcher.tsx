"use client";

import { useRouter, usePathname } from "next/navigation";
import { locales, localeCookieMaxAge, localeCookieName, type Locale } from "@/i18n/config";
import { useI18n } from "@/i18n/LocaleProvider";
import { replaceLocaleInPath } from "@/i18n/routing";

/**
 * Compact, accessible English/Español selector. A native <select> gives
 * correct semantics, keyboard operation, and visible focus for free.
 * Switching navigates to the equivalent route in the chosen locale
 * (preserving path, dynamic segments, and query string) and persists the
 * choice in the locale preference cookie for future unprefixed visits.
 */
export function LanguageSwitcher() {
  const { locale, dict } = useI18n();
  const router = useRouter();
  const pathname = usePathname();

  function handleChange(event: React.ChangeEvent<HTMLSelectElement>) {
    const nextLocale = event.target.value as Locale;
    if (nextLocale === locale) {
      return;
    }

    document.cookie = `${localeCookieName}=${nextLocale}; Max-Age=${localeCookieMaxAge}; Path=/; SameSite=Lax`;

    // Read the query string at click time (rather than via useSearchParams) so this
    // component never forces a Suspense boundary / opts pages out of static generation.
    const query = typeof window !== "undefined" ? window.location.search : "";
    const currentPathWithQuery = `${pathname ?? "/"}${query}`;
    router.push(replaceLocaleInPath(currentPathWithQuery, nextLocale));
  }

  return (
    <span className="relative inline-flex h-9 shrink-0 items-center gap-1 rounded-lg px-2 text-[13px] font-medium text-text-secondary transition-colors hover:bg-surface-muted hover:text-text-primary has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-brand">
      <span aria-hidden>{locale.toUpperCase()}</span>
      <svg viewBox="0 0 12 12" width="10" height="10" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
        <path d="M3 4.5 6 7.5l3-3" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      {/* The real control lies invisibly over the short code, so the header stays narrow. */}
      <select
        value={locale}
        onChange={handleChange}
        aria-label={dict.nav.languageSwitcherLabel}
        className="absolute inset-0 w-full cursor-pointer opacity-0"
      >
        {locales.map((option) => (
          <option key={option} value={option} className="bg-surface text-text-primary">
            {option === "en" ? dict.nav.languageEnglish : dict.nav.languageSpanish}
          </option>
        ))}
      </select>
    </span>
  );
}
