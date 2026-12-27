import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, it } from "vitest";

/** Replaced by the landing page demo. */
const EXEMPT = ["PipelinePreview.tsx"];
const FIXED_COLOR =
  /\b(bg|text|border|outline|ring|fill|stroke)-(slate|gray|zinc|sky|emerald|indigo|red|amber)-\d+|\b(text|bg)-(white|black)\b/g;

const files = ["src/components", "src/app/[lang]"].flatMap((dir) =>
  readdirSync(join(process.cwd(), dir), { recursive: true, encoding: "utf8" })
    .filter((name) => name.endsWith(".tsx") && !name.endsWith(".test.tsx"))
    .filter((name) => !EXEMPT.some((exempt) => name.endsWith(exempt)))
    .map((name) => join(dir, name)),
);

it("components use design tokens, so every color follows the theme", () => {
  const offenders = files.flatMap((file) =>
    [...readFileSync(join(process.cwd(), file), "utf8").matchAll(FIXED_COLOR)].map(([match]) => `${file}: ${match}`),
  );
  expect(files.length).toBeGreaterThan(30);
  expect(offenders).toEqual([]);
});
