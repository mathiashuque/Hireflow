import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const css = readFileSync(join(process.cwd(), "src/app/globals.css"), "utf8");
const root = css.slice(css.indexOf(":root"), css.indexOf("@theme inline"));
const theme = css.slice(css.indexOf("@theme inline"));

const tokens = new Map(
  [...root.matchAll(/--color-([\w-]+):\s*light-dark\((#[0-9a-f]{6}),\s*(#[0-9a-f]{6})\)/gi)].map(
    ([, name, light, dark]) => [name, { light, dark }],
  ),
);

function luminance(hex: string) {
  const [r, g, b] = [1, 3, 5]
    .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string) {
  const [low, high] = [luminance(a), luminance(b)].sort((x, y) => x - y);
  return (high + 0.05) / (low + 0.05);
}

const pairs: [string, string][] = [
  ...["text-primary", "text-secondary", "text-muted", "brand"].flatMap((text) =>
    ["canvas", "surface", "surface-muted"].map((back): [string, string] => [text, back]),
  ),
  ["brand-strong", "brand-soft"],
  ["on-brand", "brand-solid"],
  ...["success", "warning", "danger"].map((s): [string, string] => [`${s}-text`, `${s}-soft`]),
  ...["applied", "screening", "interview", "offer", "rejected"].map((s): [string, string] => [
    `stage-${s}-text`,
    `stage-${s}-soft`,
  ]),
];

describe("color tokens", () => {
  it.each(pairs)("%s on %s is readable in both themes", (text, back) => {
    const fg = tokens.get(text);
    const bg = tokens.get(back);
    expect(fg, `--color-${text} needs a light-dark() pair`).toBeDefined();
    expect(bg, `--color-${back} needs a light-dark() pair`).toBeDefined();
    expect(contrast(fg!.light, bg!.light)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(fg!.dark, bg!.dark)).toBeGreaterThanOrEqual(4.5);
  });

  it("registers every color with Tailwind, so its utilities exist", () => {
    const defined = [...root.matchAll(/^\s*--color-([\w-]+):/gm)].map(([, name]) => name);
    const missing = defined.filter((name) => !theme.includes(`--color-${name}: var(--color-${name})`));
    expect(missing).toEqual([]);
  });
});
