"use client";

import { themeInitScript } from "@/lib/theme";

/**
 * Goes in `<head>`. The `<html>` element around it needs `suppressHydrationWarning`.
 *
 * It only has to run in the server's HTML. When React renders it in the browser (a language
 * switch), browsers would not run it and React warns, so there it becomes plain text;
 * `ThemeToggle` restores the theme in that case.
 */
export function ThemeScript() {
  return (
    <script
      type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: themeInitScript }}
    />
  );
}
