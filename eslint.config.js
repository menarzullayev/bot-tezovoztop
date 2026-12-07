import js from "@eslint/js";
import prettier from "eslint-config-prettier";
import { defineConfig, globalIgnores } from "eslint/config";
import tseslint from "typescript-eslint";

export default defineConfig(
  globalIgnores(["coverage/**", ".tgcloud/**"]),
  js.configs.recommended,
  tseslint.configs.strictTypeChecked,
  tseslint.configs.stylisticTypeChecked,
  {
    languageOptions: {
      parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname },
    },
    rules: {
      // TypeScript (checkJs) already reports unknown names, with real types.
      "no-undef": "off",
      "@typescript-eslint/restrict-template-expressions": ["error", { allowNumber: true }],
    },
  },
  {
    // Existing bot code: these three rewrites would change what it does on falsy values or make
    // an async probe synchronous, which this tooling change must not do.
    files: ["lib/**/*.js", "handlers/**/*.js"],
    rules: {
      "@typescript-eslint/prefer-nullish-coalescing": "off",
      "@typescript-eslint/prefer-optional-chain": "off",
      "@typescript-eslint/require-await": "off",
    },
  },
  {
    // L3 layer rule: business code never reaches the platform, the tables or an adapter.
    files: ["lib/modules/*/domain/**/*.js", "lib/modules/*/application/**/*.js"],
    rules: {
      "no-restricted-imports": [
        "error",
        { patterns: ["sdk", "sdk/*", "schema", "**/infrastructure/**", "**/presentation/**"] },
      ],
    },
  },
  { files: ["eslint.config.js"], extends: [tseslint.configs.disableTypeChecked] },
  prettier,
);
