"use client";

import { AuthPanel } from "@/components/AuthPanel";
import { LoginForm } from "@/components/LoginForm";
import { useI18n } from "@/i18n/LocaleProvider";

export default function LoginPage() {
  const { dict } = useI18n();

  return (
    <AuthPanel title={dict.auth.loginTitle} subtitle={dict.auth.loginSubtitle}>
      <LoginForm />
    </AuthPanel>
  );
}
