"use client";

import Link from "next/link";
import { BrandMark } from "@/components/BrandMark";
import { AuthNav } from "@/components/AuthNav";
import { Footer } from "@/components/shell/Footer";
import { LanguageSwitcher } from "@/components/shell/LanguageSwitcher";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { useI18n } from "@/i18n/LocaleProvider";

type PublicShellProps = {
  children: React.ReactNode;
};

/**
 * Shared shell for landing/auth/invitation routes: brand header, a widescreen content
 * canvas, and a footer. Individual pages compose their own inner panel widths so a
 * split desktop layout and a narrow centered panel can share the same outer canvas.
 */
export function PublicShell({ children }: PublicShellProps) {
  const { href } = useI18n();

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-40 border-b border-border bg-canvas/80 backdrop-blur-md">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between h-14 gap-3 px-4 sm:px-8">
          <Link
            href={href("/")}
            className="rounded-sm"
          >
            <BrandMark compactOnMobile />
          </Link>
          <div className="flex items-center gap-1 sm:gap-2">
            <LanguageSwitcher />
            <ThemeToggle />
            <AuthNav />
          </div>
        </div>
      </header>
      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-4 sm:px-8">{children}</main>
      <Footer variant="public" />
    </div>
  );
}
