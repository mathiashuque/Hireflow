import { themeInitScript } from "@/lib/theme";

/** Goes in `<head>`. The `<html>` element around it needs `suppressHydrationWarning`. */
export function ThemeScript() {
  return <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />;
}
