import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { foregroundFor, isHexColor, readAccent, readField, setAccent, setField } from "../scripts/rebrand.mjs";

const brand = readFileSync(path.join(process.cwd(), "config", "brand.ts"), "utf8");
const css = readFileSync(path.join(process.cwd(), "app", "globals.css"), "utf8");

describe("rebrand script helpers", () => {
  it("reads and sets a brand field, keeping the rest of the file", () => {
    const old = readField(brand, "name") as string;
    expect(old.length).toBeGreaterThan(0);
    const out = setField(brand, "name", 'Foo "Bar" Inc') as string;
    expect(readField(out, "name")).toBe('Foo "Bar" Inc');
    expect(out.replace(/name: .*,/, "")).toBe(brand.replace(/name: .*,/, ""));
  });

  it("sets the accent color in the CSS tokens", () => {
    const out = setAccent(css, "#0B5FFF") as string;
    expect(readAccent(out)).toBe("#0b5fff");
    expect(out).toMatch(/--ring:\s*#0b5fff;/);
  });

  it("validates hex colors and picks readable text color", () => {
    expect(isHexColor("#1f5a43")).toBe(true);
    expect(isHexColor("blue")).toBe(false);
    expect(foregroundFor("#ffffff")).toBe("#1d1b17");
    expect(foregroundFor("#1f5a43")).toBe("#fbfaf6");
  });
});
