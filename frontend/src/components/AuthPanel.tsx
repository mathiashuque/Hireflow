"use client";

import { PublicShell } from "@/components/shell/PublicShell";
import { Reveal } from "@/components/motion/Reveal";

type AuthPanelProps = {
  title: string;
  subtitle: string;
  children: React.ReactNode;
};

/** The single quiet column shared by log in and sign up. */
export function AuthPanel({ title, subtitle, children }: AuthPanelProps) {
  return (
    <PublicShell>
      <div className="flex flex-1 items-center justify-center py-16">
        <Reveal className="w-full max-w-sm">
          <h1 className="text-3xl font-semibold tracking-tight text-balance text-text-primary sm:text-4xl">{title}</h1>
          <p className="mt-2 text-text-secondary">{subtitle}</p>
          <div className="mt-8">{children}</div>
        </Reveal>
      </div>
    </PublicShell>
  );
}
