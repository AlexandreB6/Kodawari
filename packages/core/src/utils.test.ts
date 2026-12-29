import { describe, expect, it } from "vitest";
import { extractIdFromSlug, makeSlug } from "./utils";

describe("makeSlug", () => {
  it("retire accents, ponctuation et tirets en bordure", () => {
    expect(makeSlug("Amélie : le Fabuleux Destin !", 194)).toBe("amelie-le-fabuleux-destin-194");
  });
});

describe("extractIdFromSlug", () => {
  it("retrouve l'identifiant, même si le titre finit par un nombre", () => {
    expect(extractIdFromSlug(makeSlug("Blade Runner 2049", 335984))).toBe(335984);
  });

  it("retrouve l'identifiant d'un titre sans caractère latin", () => {
    expect(extractIdFromSlug(makeSlug("千と千尋の神隠し", 129))).toBe(129);
  });

  it("refuse un slug sans identifiant", () => {
    expect(() => extractIdFromSlug("blade-runner")).toThrow("Slug invalide");
  });
});
