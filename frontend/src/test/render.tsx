import { render } from "@testing-library/react";
import { MotionConfig } from "motion/react";
import { LocaleProvider } from "@/i18n/LocaleProvider";

/** Renders with the English dictionary. `reducedMotion` stands in for the system setting. */
export function renderApp(ui: React.ReactElement, { reducedMotion = false } = {}) {
  return render(ui, {
    wrapper: ({ children }) => (
      <MotionConfig reducedMotion={reducedMotion ? "always" : "never"}>
        <LocaleProvider locale="en">{children}</LocaleProvider>
      </MotionConfig>
    ),
  });
}
