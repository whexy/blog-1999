import js from "@eslint/js";
import tseslint from "typescript-eslint";
import nextCoreWebVitals from "eslint-config-next/core-web-vitals";
import prettierRecommended from "eslint-plugin-prettier/recommended";

export default tseslint.config(
  {
    ignores: [
      ".open-next/**",
      ".cloudflare/**",
      "public/**",
      // Vendored / pre-built bundle (minified), not authored source.
      "components/UI/Website/404/aav1-player.es.js",
      // Audit-only config, linted via its own script.
      "eslint.shadcn.mjs",
    ],
  },
  js.configs.recommended,
  ...nextCoreWebVitals,
  ...tseslint.configs.recommended,
  prettierRecommended,
);
