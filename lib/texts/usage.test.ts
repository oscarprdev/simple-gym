import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, expect, it } from "vitest";
import es from "./es.json";

const ROOT = join(__dirname, "..", "..");
const SOURCE_DIRS = ["app", "components", "lib"];
const TEXTS_DIR = join(ROOT, "lib", "texts");

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (path === TEXTS_DIR) return [];
    if (statSync(path).isDirectory()) return walk(path);
    return /\.(ts|tsx)$/.test(name) && !/\.test\.tsx?$/.test(name) ? [path] : [];
  });
}

const FILES = SOURCE_DIRS.flatMap((dir) => walk(join(ROOT, dir))).map((path) => ({
  path: relative(ROOT, path),
  source: readFileSync(path, "utf8"),
}));

/** Drops comments so prose in them is never mistaken for copy. */
function stripComments(source: string): string {
  return source.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:])\/\/.*$/gm, "$1");
}

const LETTERS = /[A-Za-zÁÉÍÓÚáéíóúñÑ]/;
/** Text between a closing `>` and the next `<`; `{}` expressions split it, so they are never matched. */
const JSX_TEXT = />([^<>{}=;()"&|]*)</g;
const COPY_ATTRIBUTE = /\b(aria-label|title|placeholder|alt)="([^"]+)"/g;

/**
 * Allowlist for strings that are not user copy. Each entry is `file: text`.
 * Empty on purpose: add a line here, with a reason, only when truly needed.
 */
const ALLOWED: Record<string, string> = {};

function findHardCodedCopy(path: string, source: string): string[] {
  const code = stripComments(source);
  const found: string[] = [];
  for (const [, text] of code.matchAll(JSX_TEXT)) {
    if (LETTERS.test(text)) found.push(text.trim());
  }
  for (const [, attr, value] of code.matchAll(COPY_ATTRIBUTE)) {
    if (LETTERS.test(value)) found.push(`${attr}="${value}"`);
  }
  return found.filter((text) => ALLOWED[`${path}: ${text}`] === undefined);
}

describe("copy guard", () => {
  it("keeps every user-visible string in lib/texts/es.json", () => {
    const offenders = FILES.filter(({ path }) => path.endsWith(".tsx")).flatMap(
      ({ path, source }) => findHardCodedCopy(path, source).map((text) => `${path}: ${text}`),
    );
    expect(offenders).toEqual([]);
  });

  it("detects hard-coded JSX text and attributes", () => {
    expect(findHardCodedCopy("x.tsx", "<p>Hello there</p>")).toEqual(["Hello there"]);
    expect(findHardCodedCopy("x.tsx", '<button aria-label="Close" />')).toEqual([
      'aria-label="Close"',
    ]);
    expect(findHardCodedCopy("x.tsx", '<p>{t("home.title")}</p>')).toEqual([]);
    expect(findHardCodedCopy("x.tsx", "<p>{count}</p>")).toEqual([]);
  });
});

/** Keys composed at runtime (`t(`prefix.${x}`)`): every leaf under these prefixes counts as used. */
const DYNAMIC_PREFIXES = ["calendar.weekdays.", "progress.ranges.", "progress.filters."];

function leaves(node: unknown, prefix = ""): string[] {
  if (typeof node === "string") return [prefix.slice(0, -1)];
  return Object.entries(node as Record<string, unknown>).flatMap(([key, value]) =>
    leaves(value, `${prefix}${key}.`),
  );
}

describe("es.json usage", () => {
  const code = FILES.map(({ source }) => source).join("\n");
  // Plural leaves are used through their base key.
  const keys = leaves(es).map((key) => key.replace(/\.(one|other)$/, ""));

  it("has no dead keys", () => {
    const dead = [...new Set(keys)].filter(
      (key) =>
        !DYNAMIC_PREFIXES.some((prefix) => key.startsWith(prefix)) &&
        !code.includes(`"${key}"`),
    );
    expect(dead).toEqual([]);
  });
});
