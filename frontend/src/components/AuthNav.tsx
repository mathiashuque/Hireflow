"use client";

import Link from "next/link";
import { useAuth } from "@/lib/auth/AuthProvider";
import { Button } from "@/components/ui/Button";
import { buttonStyles } from "@/components/ui/buttonStyles";
import { useI18n } from "@/i18n/LocaleProvider";

export function AuthNav() {
  const { status, user, logout } = useAuth();
  const { dict, href } = useI18n();

  if (status === "loading") {
    return <span className="text-sm text-text-muted">{dict.common.loading}</span>;
  }

  if (status === "authenticated" && user) {
    return (
      <>
        <Button variant="ghost" size="sm" onClick={() => void logout()}>
          {dict.nav.logout}
        </Button>
        <Link href={href("/dashboard")} className={buttonStyles({ size: "sm" })}>
          {dict.nav.dashboard}
        </Link>
      </>
    );
  }

  return (
    <>
      <Link href={href("/login")} className={buttonStyles({ variant: "ghost", size: "sm" })}>
        {dict.nav.login}
      </Link>
      <Link href={href("/register")} className={`${buttonStyles({ variant: "primary", size: "sm" })} max-[359px]:hidden`}>
        {dict.nav.signup}
      </Link>
    </>
  );
}
