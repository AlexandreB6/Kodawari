import { describe, expect, it } from "vitest";
import type { Card, Finish } from "@/data/catalog";
import {
  basePrice,
  DEFAULT_LANG_COEFFICIENTS,
  missingPrice,
  parseCoefficients,
  unitPrice,
  type PriceGuide,
} from "./pricing";

const card = (id: string, finishes: Finish[]): Card => ({
  id,
  set: "fin",
  cn: "1",
  name: id,
  rarity: "rare",
  colors: [],
  type: "Creature",
  finishes,
});

const both = card("both", ["nonfoil", "foil"]);
const foilOnly = card("foil-only", ["foil"]);
const guide: PriceGuide = {
  date: null,
  prices: { both: [2, 5], "foil-only": [8, null], "no-foil-price": [2, null] },
};

describe("basePrice", () => {
  it("distingue le normal du foil", () => {
    expect(basePrice(guide, both, "nonfoil")).toBe(2);
    expect(basePrice(guide, both, "foil")).toBe(5);
  });

  it("utilise le prix normal d'une carte qui n'existe qu'en foil", () => {
    expect(basePrice(guide, foilOnly, "foil")).toBe(8);
  });

  it("ne fait pas passer le prix normal pour un prix foil", () => {
    expect(basePrice(guide, card("no-foil-price", ["nonfoil", "foil"]), "foil")).toBeNull();
  });

  it("ne cote ni les cartes signées ni les cartes inconnues", () => {
    expect(basePrice(guide, both, "signed")).toBeNull();
    expect(basePrice(guide, card("inconnue", ["nonfoil"]), "nonfoil")).toBeNull();
  });
});

describe("unitPrice", () => {
  it("applique le coefficient de langue", () => {
    expect(unitPrice(guide, both, "nonfoil", "fr", { ...DEFAULT_LANG_COEFFICIENTS, fr: 0.5 })).toBe(1);
  });
});

describe("missingPrice", () => {
  it("compte en normal si possible, sinon en foil", () => {
    expect(missingPrice(guide, both)).toBe(2);
    expect(missingPrice(guide, foilOnly)).toBe(8);
  });
});

describe("parseCoefficients", () => {
  it("garde les valeurs valides et ignore le reste", () => {
    const out = parseCoefficients({ fr: 0.5, ja: "2", de: -1, it: 11, inconnue: 3 });
    expect(out).toEqual({ ...DEFAULT_LANG_COEFFICIENTS, fr: 0.5 });
  });

  it("retombe sur les valeurs par défaut", () => {
    expect(parseCoefficients(null)).toEqual(DEFAULT_LANG_COEFFICIENTS);
  });
});
