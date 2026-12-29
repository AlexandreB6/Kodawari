import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    // Monorepo : `next` n'est pas à la racine du lint.
    settings: { next: { rootDir: "apps/*/" } },
    rules: {
      // Choix du projet : les CDN (TMDB, Scryfall…) servent déjà la bonne taille.
      "@next/next/no-img-element": "off",
      // Présents dans le code avant l'arrivée du lint. À repasser en "error"
      // une fois les cas existants corrigés.
      "react-hooks/set-state-in-effect": "warn",
      "react-hooks/refs": "warn",
    },
  },
  globalIgnores([
    "**/.next/**",
    "**/next-env.d.ts",
    "**/src/generated/**",
    "**/public/sw.js",
    "**/test-results/**",
    "**/playwright-report/**",
  ]),
]);
