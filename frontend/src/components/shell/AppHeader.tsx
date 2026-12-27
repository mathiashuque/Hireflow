"use client";

import Link from "next/link";
import { useAuth } from "@/lib/auth/AuthProvider";
import { BrandMark } from "@/components/BrandMark";
import { LanguageSwitcher } from "@/components/shell/LanguageSwitcher";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { Button } from "@/components/ui/Button";
import { useI18n } from "@/i18n/LocaleProvider";

/** Persistent authenticated top bar: Hireflow/dashboard affordance, signed-in user, and logout. */
export function AppHeader() {
  const { user, logout } = useAuth();
  const { dict, href } = useI18n();

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-canvas/80 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl h-14 items-center justify-between gap-3 px-4 sm:px-8">
        <Link
          href={href("/dashboard")}
          className="rounded-sm"
        >
          <BrandMark compactOnMobile />
        </Link>

        <div className="flex min-w-0 items-center gap-1 sm:gap-2">
          <LanguageSwitcher />
          <ThemeToggle />
          {user ? (
            <span className="hidden max-w-48 truncate px-1 text-sm text-text-secondary sm:inline">{user.displayName}</span>
          ) : null}
          <Button variant="ghost" size="sm" onClick={() => void logout()}>
            {dict.nav.logout}
          </Button>
        </div>
      </div>
    </header>
  );
}
