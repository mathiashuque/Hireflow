"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { useAuth } from "@/lib/auth/AuthProvider";
import { PublicShell } from "@/components/shell/PublicShell";
import { Reveal } from "@/components/motion/Reveal";
import { PipelineDemo } from "@/components/PipelineDemo";
import { buttonStyles } from "@/components/ui/buttonStyles";
import { staggerContainer, staggerItem } from "@/lib/motion";
import { useI18n } from "@/i18n/LocaleProvider";

export function HomeClient() {
  const { dict, href } = useI18n();
  const { status } = useAuth();

  return (
    <PublicShell>
      <section className="grid items-center gap-12 pt-16 pb-16 sm:pt-24 lg:grid-cols-[1.1fr_1fr] lg:gap-16 lg:pb-24">
        <Reveal className="min-w-0">
          <p className="mb-5 text-sm font-medium text-brand">{dict.landing.eyebrow}</p>
          <h1 className="text-5xl leading-[1.02] font-semibold tracking-tighter text-balance text-text-primary sm:text-7xl">
            {dict.landing.heading}
          </h1>
          <p className="mt-6 max-w-lg text-lg leading-8 text-text-secondary">{dict.landing.subheading}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            {status === "authenticated" ? (
              <Link href={href("/dashboard")} className={buttonStyles({ variant: "primary", size: "lg" })}>
                {dict.nav.dashboard}
              </Link>
            ) : (
              <>
                <Link href={href("/register")} className={buttonStyles({ variant: "primary", size: "lg" })}>
                  {dict.nav.signup}
                </Link>
                <Link href={href("/login")} className={buttonStyles({ size: "lg" })}>
                  {dict.nav.login}
                </Link>
              </>
            )}
          </div>
        </Reveal>

        <Reveal variant="fade" delay={0.12} className="min-w-0">
          <PipelineDemo />
        </Reveal>
      </section>

      <motion.ul
        initial="hidden"
        animate="show"
        variants={staggerContainer}
        className="grid gap-8 pb-20 sm:grid-cols-3 sm:gap-10"
      >
        {dict.landing.features.map((feature) => (
          <motion.li key={feature.title} variants={staggerItem} className="border-t border-border-strong pt-4">
            <h2 className="font-semibold text-text-primary">{feature.title}</h2>
            <p className="mt-2 text-sm leading-6 text-text-secondary">{feature.description}</p>
          </motion.li>
        ))}
      </motion.ul>
    </PublicShell>
  );
}
