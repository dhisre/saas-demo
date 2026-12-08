#!/usr/bin/env node
/**
 * Re-brand the app for a new client.
 *
 *   npm run rebrand                      ask for each value (Enter keeps the current one)
 *   npm run rebrand -- --name "Foo" --accent "#0b5fff" --yes
 *   npm run rebrand -- --dry-run         show the changes, write nothing
 *
 * Flags: --name --tagline --description --domain --email --legal --accent --yes --dry-run
 * Changes only: config/brand.ts (field values) and the accent color in app/globals.css.
 */
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import readline from "node:readline/promises";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const brandFile = path.join(root, "config", "brand.ts");
const cssFile = path.join(root, "app", "globals.css");

/** brand.ts field name -> prompt label and CLI flag. */
export const FIELDS = [
  { key: "name", flag: "name", label: "Brand name" },
  { key: "tagline", flag: "tagline", label: "Tagline" },
  { key: "description", flag: "description", label: "Short description" },
  { key: "domain", flag: "domain", label: "Domain (no https://)" },
  { key: "supportEmail", flag: "email", label: "Support email" },
  { key: "legalName", flag: "legal", label: "Legal entity name" },
];

const fieldRegex = (key) => new RegExp(`^(\\s*${key}:\\s*)"((?:[^"\\\\]|\\\\.)*)"(,\\s*)$`, "m");

export function readField(source, key) {
  const m = source.match(fieldRegex(key));
  return m ? JSON.parse(`"${m[2]}"`) : "";
}

export function setField(source, key, value) {
  if (!fieldRegex(key).test(source)) throw new Error(`Field "${key}" not found in config/brand.ts`);
  return source.replace(fieldRegex(key), (_all, a, _old, c) => `${a}${JSON.stringify(value)}${c}`);
}

export function isHexColor(v) {
  return /^#[0-9a-fA-F]{6}$/.test(v);
}

/** Pick dark or light text for a given background, by relative luminance (WCAG). */
export function foregroundFor(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return lum > 0.4 ? "#1d1b17" : "#fbfaf6";
}

export function setAccent(css, hex) {
  const h = hex.toLowerCase();
  let out = css;
  for (const [name, value] of [
    ["--primary", h],
    ["--primary-foreground", foregroundFor(h)],
    ["--ring", h],
  ]) {
    const re = new RegExp(`(^\\s*${name}:\\s*)#[0-9a-fA-F]{3,8}(;)`, "m");
    if (!re.test(out)) throw new Error(`${name} not found in app/globals.css`);
    out = out.replace(re, `$1${value}$2`);
  }
  return out;
}

export function readAccent(css) {
  const m = css.match(/^\s*--primary:\s*(#[0-9a-fA-F]{6});/m);
  return m ? m[1] : "";
}

function parseArgs(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (!a.startsWith("--")) continue;
    const name = a.slice(2);
    if (name === "yes" || name === "dry-run") args[name] = true;
    else args[name] = argv[++i];
  }
  return args;
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  let brand = await readFile(brandFile, "utf8");
  let css = await readFile(cssFile, "utf8");

  const current = Object.fromEntries(FIELDS.map((f) => [f.key, readField(brand, f.key)]));
  const currentAccent = readAccent(css);
  const next = { ...current };
  let accent = currentAccent;

  const interactive = process.stdin.isTTY && !args.yes && FIELDS.every((f) => args[f.flag] === undefined) && args.accent === undefined;

  if (interactive) {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
    console.log("Press Enter to keep the current value.\n");
    for (const f of FIELDS) {
      const answer = (await rl.question(`${f.label} [${current[f.key]}]: `)).trim();
      if (answer) next[f.key] = answer;
    }
    for (;;) {
      const answer = (await rl.question(`Accent color, 6-digit hex [${currentAccent}]: `)).trim();
      if (!answer) break;
      if (isHexColor(answer)) {
        accent = answer;
        break;
      }
      console.log("Use a 6-digit hex color, for example #1f5a43.");
    }
    rl.close();
  } else {
    for (const f of FIELDS) if (args[f.flag] !== undefined) next[f.key] = String(args[f.flag]).trim();
    if (args.accent !== undefined) {
      if (!isHexColor(args.accent)) throw new Error("--accent must be a 6-digit hex color, for example #1f5a43");
      accent = args.accent;
    }
  }

  if (next.supportEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(next.supportEmail)) throw new Error("Support email is not valid");
  if (/^https?:\/\//i.test(next.domain)) throw new Error("Domain must not start with http:// or https://");
  if (!next.name) throw new Error("Brand name must not be empty");

  for (const f of FIELDS) brand = setField(brand, f.key, next[f.key]);
  if (accent && accent !== currentAccent) css = setAccent(css, accent);

  console.log("\nChanges:");
  let changed = 0;
  for (const f of FIELDS) {
    if (next[f.key] !== current[f.key]) {
      console.log(`  ${f.key}: ${JSON.stringify(current[f.key])} -> ${JSON.stringify(next[f.key])}`);
      changed++;
    }
  }
  if (accent !== currentAccent) {
    console.log(`  accent: ${currentAccent} -> ${accent.toLowerCase()}`);
    changed++;
  }
  if (!changed) return console.log("  none");

  if (args["dry-run"]) return console.log("\nDry run. Nothing was written.");

  await writeFile(brandFile, brand);
  await writeFile(cssFile, css);
  console.log("\nWritten: config/brand.ts, app/globals.css");
  console.log("Next: replace the landing copy, legal pages, logo and favicon. See docs/CUSTOMIZE.md.");
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((e) => {
    console.error(`Error: ${e.message}`);
    process.exitCode = 1;
  });
}
