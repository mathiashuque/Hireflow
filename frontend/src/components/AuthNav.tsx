"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { useAuth } from "@/lib/auth/AuthProvider";
import { tapScale } from "@/lib/motion";
import { useI18n } from "@/i18n/LocaleProvider";

export function AuthNav() {
  const { status, user, logout } = useAuth();
  const { dict, href } = useI18n();

  if (status === "loading") {
    return <span className="text-sm text-text-muted">{dict.common.loading}</span>;
  }

  if (status === "authenticated" && user) {
    return (
      <div className="flex items-center gap-2.5">
        <Link
          href={href("/dashboard")}
          className="rounded-full border border-border-strong px-3.5 py-1.5 text-xs font-medium text-text-secondary transition hover:border-brand hover:text-brand focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
        >
          {dict.nav.dashboard}
        </Link>
        <motion.button
          type="button"
          whileTap={tapScale.whileTap}
          transition={tapScale.transition}
          onClick={() => void logout()}
          className="rounded-full bg-text-primary px-3.5 py-1.5 text-xs font-medium text-canvas transition hover:opacity-85 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
        >
          {dict.nav.logout}
        </motion.button>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2.5">
      <Link
        href={href("/login")}
        className="rounded-full border border-border-strong px-3.5 py-1.5 text-xs font-medium text-text-secondary transition hover:border-brand hover:text-brand focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
      >
        {dict.nav.login}
      </Link>
      <Link
        href={href("/register")}
        className="rounded-full bg-text-primary px-3.5 py-1.5 text-xs font-medium text-canvas transition hover:opacity-85 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
      >
        {dict.nav.signup}
      </Link>
    </div>
  );
}
