import es from "./es.json";

type Texts = typeof es;

type Leaves<T, Prefix extends string = ""> = {
  [K in keyof T & string]: T[K] extends string
    ? `${Prefix}${K}`
    : Leaves<T[K], `${Prefix}${K}.`>;
}[keyof T & string];

/** Every dotted path to a string in `es.json`; a wrong key fails `tsc`. */
export type TextKey = Leaves<Texts>;

/** Base of a plural pair: `x` when both `x.one` and `x.other` exist. */
export type PluralKey = TextKey extends infer K
  ? K extends `${infer Base}.one`
    ? Base
    : never
  : never;

export type TextVars = Record<string, string | number>;

/** Replaces `{name}` with `vars.name`; unknown placeholders stay visible. */
export function interpolate(template: string, vars?: TextVars): string {
  if (!vars) return template;
  return template.replace(/\{(\w+)\}/g, (match, name: string) =>
    name in vars ? String(vars[name]) : match,
  );
}

function resolve(key: string): string {
  let node: unknown = es;
  for (const part of key.split(".")) {
    if (typeof node !== "object" || node === null) return key;
    node = (node as Record<string, unknown>)[part];
  }
  return typeof node === "string" ? node : key;
}

/** Spanish copy for `key`, with `{var}` interpolation. */
export function t(key: TextKey, vars?: TextVars): string {
  return interpolate(resolve(key), vars);
}

/** Plural copy: Spanish uses `.one` for exactly 1, `.other` for everything else (0 included). `{count}` is filled in. */
export function tn(base: PluralKey, count: number, vars?: TextVars): string {
  const key = `${base}.${count === 1 ? "one" : "other"}`;
  return interpolate(resolve(key), { count, ...vars });
}
