"use client";

import { AuthPanel } from "@/components/AuthPanel";
import { RegisterForm } from "@/components/RegisterForm";
import { useI18n } from "@/i18n/LocaleProvider";

export default function RegisterPage() {
  const { dict } = useI18n();

  return (
    <AuthPanel title={dict.auth.registerTitle} subtitle={dict.auth.registerSubtitle}>
      <RegisterForm />
    </AuthPanel>
  );
}
