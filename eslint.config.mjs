// @ts-check
import js from "@eslint/js";
import vitest from "@vitest/eslint-plugin";
import angular from "angular-eslint";
import eslintConfigPrettier from "eslint-config-prettier/flat";
import pluginCypress from "eslint-plugin-cypress";
import { defineConfig, globalIgnores } from "eslint/config";
import globals from "globals";
import tseslint from "typescript-eslint";

// Same configuration as Dash-Web, only the prefixes differ
const PREFIX = "cash-manager";
const DIRECTIVE_PREFIX = "cashManager";

export default defineConfig([
  // Generated files (node_modules is ignored by default)
  globalIgnores([
    ".angular",
    "bundle-stats",
    "coverage",
    "cypress/downloads",
    "cypress/reports",
    "cypress/results",
    "dist",
    "documentation",
    "out-tsc"
  ]),

  {
    name: `${PREFIX}/linter-options`,
    linterOptions: {
      reportUnusedDisableDirectives: "error",
      reportUnusedInlineConfigs: "error"
    }
  },

  // JavaScript and TypeScript: shared base
  {
    name: `${PREFIX}/javascript`,
    files: ["**/*.{js,mjs,cjs,ts,mts,cts}"],
    extends: [js.configs.recommended]
  },

  // TypeScript, with type information from the tsconfig of each file
  {
    name: `${PREFIX}/typescript`,
    files: ["**/*.{ts,mts,cts}"],
    extends: [
      tseslint.configs.strictTypeChecked,
      tseslint.configs.stylisticTypeChecked
    ],
    languageOptions: {
      parserOptions: {
        projectService: {
          // Root config files are not part of any tsconfig
          allowDefaultProject: ["*.ts"]
        },
        tsconfigRootDir: import.meta.dirname
      }
    },
    rules: {
      "@typescript-eslint/explicit-member-accessibility": "error",
      // `||` is intentionally used to fall back on empty strings
      "@typescript-eslint/prefer-nullish-coalescing": [
        "error",
        { ignorePrimitives: { string: true } }
      ],
      // Numbers read well in template literals, such as `${width}px`
      "@typescript-eslint/restrict-template-expressions": [
        "error",
        { allowNumber: true }
      ],
      // Angular components, directives and modules can be empty classes
      "@typescript-eslint/no-extraneous-class": [
        "error",
        { allowWithDecorator: true }
      ]
    }
  },

  // Angular application code (components, directives, services, ...)
  {
    name: `${PREFIX}/angular`,
    files: ["src/**/*.ts"],
    extends: [angular.configs.tsRecommended],
    processor: angular.processInlineTemplates,
    languageOptions: { globals: globals.browser },
    rules: {
      "@angular-eslint/component-selector": [
        "error",
        { type: "element", prefix: PREFIX, style: "kebab-case" }
      ],
      "@angular-eslint/directive-selector": [
        "error",
        { type: "attribute", prefix: DIRECTIVE_PREFIX, style: "camelCase" }
      ],
      // Modern Angular APIs
      "@angular-eslint/prefer-signals": "error",
      "@angular-eslint/prefer-signal-model": "error",
      "@angular-eslint/prefer-output-emitter-ref": "error",
      "@angular-eslint/prefer-output-readonly": "error",
      "@angular-eslint/prefer-service-decorator": "error",
      "@angular-eslint/prefer-host-metadata-property": "error",
      // Signals
      "@angular-eslint/computed-must-return": "error",
      "@angular-eslint/no-uncalled-signals": "error",
      "@angular-eslint/no-implicit-take-until-destroyed": "error",
      // Components, directives and pipes
      "@angular-eslint/consistent-component-styles": "error",
      "@angular-eslint/relative-url-prefix": "error",
      "@angular-eslint/use-component-selector": "error",
      "@angular-eslint/use-component-view-encapsulation": "error",
      "@angular-eslint/no-duplicates-in-metadata-arrays": "error",
      "@angular-eslint/no-pipe-impure": "error",
      "@angular-eslint/contextual-decorator": "error",
      // Lifecycle hooks
      "@angular-eslint/no-async-lifecycle-method": "error",
      "@angular-eslint/no-lifecycle-call": "error",
      "@angular-eslint/require-lifecycle-on-prototype": "error",
      "@angular-eslint/sort-lifecycle-methods": "error"
    }
  },

  // Angular templates, external and inline
  {
    name: `${PREFIX}/angular-templates`,
    files: ["src/**/*.html"],
    extends: [
      angular.configs.templateRecommended,
      angular.configs.templateAccessibility
    ],
    rules: {
      "@angular-eslint/template/button-has-type": "error",
      // Angular merges a static class or style with its binding
      "@angular-eslint/template/no-duplicate-attributes": [
        "error",
        { allowStylePrecedenceDuplicates: true }
      ],
      "@angular-eslint/template/no-empty-control-flow": "error",
      "@angular-eslint/template/no-positive-tabindex": "error",
      "@angular-eslint/template/prefer-at-else": "error",
      "@angular-eslint/template/prefer-at-empty": "error",
      "@angular-eslint/template/prefer-built-in-pipes": "error",
      "@angular-eslint/template/prefer-contextual-for-variables": "error",
      "@angular-eslint/template/prefer-ngsrc": "error",
      "@angular-eslint/template/prefer-self-closing-tags": "error",
      "@angular-eslint/template/prefer-static-string-properties": "error",
      "@angular-eslint/template/prefer-template-literal": "error",
      // Styles belong in SCSS files: class bindings, never inline styles
      "@angular-eslint/template/prefer-class-binding": "error",
      "@angular-eslint/template/no-inline-styles": [
        "error",
        { allowBindToStyle: false }
      ]
    }
  },

  // Unit tests, run with Vitest
  {
    name: `${PREFIX}/vitest`,
    files: ["src/**/*.spec.ts"],
    extends: [vitest.configs.recommended],
    settings: { vitest: { typecheck: true } },
    rules: {
      // Replaced by the Vitest version, which allows `expect(service.method).toHaveBeenCalled()`
      "@typescript-eslint/unbound-method": "off",
      "vitest/unbound-method": "error",
      // Assertions are also made by helpers and by the HttpTestingController
      "vitest/expect-expect": [
        "error",
        {
          assertFunctionNames: [
            "expect",
            "expect*",
            "httpTestingController.expect*"
          ]
        }
      ],
      // Vitest accepts a custom message as second argument
      "vitest/valid-expect": ["error", { maxArgs: 2 }],
      // Focused or skipped tests must not be committed
      "vitest/no-focused-tests": "error",
      "vitest/no-disabled-tests": "error",
      // Consistent and precise tests
      "vitest/consistent-test-it": ["error", { fn: "it" }],
      "vitest/no-standalone-expect": "error",
      "vitest/prefer-hooks-on-top": "error",
      "vitest/prefer-hooks-in-order": "error",
      "vitest/prefer-to-be": "error",
      "vitest/prefer-to-contain": "error",
      "vitest/prefer-to-have-length": "error",
      "vitest/prefer-spy-on": "error"
    }
  },

  // Cypress end-to-end tests, run in the browser
  {
    name: `${PREFIX}/cypress`,
    files: ["cypress/**/*.ts"],
    extends: [pluginCypress.configs.recommended]
  },

  // Node.js: tooling config files at the project root and the Cypress plugins
  {
    name: `${PREFIX}/node-tooling`,
    files: ["*.{js,mjs,cjs,ts,mts,cts}", "cypress/plugins/**/*.ts"],
    languageOptions: { globals: globals.node }
  },

  // Turns off the rules that conflict with Prettier, must stay last
  eslintConfigPrettier
]);
