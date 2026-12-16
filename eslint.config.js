// @ts-check
const tseslint = require("typescript-eslint");
const angular = require("angular-eslint");
const stylistic = require("@stylistic/eslint-plugin");

/*
 * ═══════════════════════════════════════════════════════════════════════════
 * Code style rules
 * The same way the code is written in Le Mystère du Prince (hold and win):
 * full names, explicit public/private, return types everywhere,
 * double quotes, "else" on a new line, never "!".
 * ═══════════════════════════════════════════════════════════════════════════
 */
const codeStyleRules = {
  // Formatting
  "@stylistic/quotes": ["error", "double", { avoidEscape: true }],
  "@stylistic/semi": ["error", "always"],
  "@stylistic/brace-style": ["error", "stroustrup", { allowSingleLine: true }],
  "@stylistic/comma-dangle": ["error", "always-multiline"],
  "@stylistic/indent": ["error", 2, { SwitchCase: 1 }],

  // Classes: every member says if it is public, protected or private (constructor stays plain)
  "@typescript-eslint/explicit-member-accessibility": [
    "error",
    { accessibility: "explicit", overrides: { constructors: "no-public" } },
  ],
  // Every method and function says what it returns
  "@typescript-eslint/explicit-function-return-type": [
    "error",
    { allowExpressions: true, allowTypedFunctionExpressions: true, allowHigherOrderFunctions: true },
  ],
  // Fields first, then the constructor, then the methods
  "@typescript-eslint/member-ordering": [
    "error",
    { default: ["signature", "field", "constructor", "method"] },
  ],
  // Never "value!": check with ?. and ?? instead
  "@typescript-eslint/no-non-null-assertion": "error",
  // Arrays as Type[], not Array<Type>
  "@typescript-eslint/array-type": ["error", { default: "array" }],
  // No one-letter names (p, r, i): the name says what it holds
  // (object keys like Supabase's .eq() and the language codes el/en are names from outside, they stay)
  "id-length": ["error", {
    min: 3,
    properties: "never",
    exceptions: ["id", "to", "ok", "db", "at", "of", "x", "y", "_", "el", "en"],
  }],
  // Enums: PascalCase name, UPPER_CASE members · types and classes: PascalCase
  "@typescript-eslint/naming-convention": [
    "error",
    { selector: "enumMember", format: ["UPPER_CASE"] },
    { selector: "typeLike", format: ["PascalCase"] },
  ],
};

module.exports = tseslint.config(
  {
    files: ["**/*.ts"],
    ignores: ["projects/**/*"],
    extends: [...angular.configs.tsRecommended],
    processor: angular.processInlineTemplates,
    plugins: { "@stylistic": stylistic, "@typescript-eslint": tseslint.plugin },
    rules: {
      "@angular-eslint/component-class-suffix": [
        "error",
        { suffixes: ["Page", "Component"] },
      ],
      "@angular-eslint/component-selector": [
        "error",
        { type: "element", prefix: "app", style: "kebab-case" },
      ],
      "@angular-eslint/directive-selector": [
        "error",
        { type: "attribute", prefix: "app", style: "camelCase" },
      ],
      ...codeStyleRules,
    },
  },
  {
    // Tests: the helpers return big fake objects; a return type there makes the test harder to read
    files: ["**/*.spec.ts"],
    rules: { "@typescript-eslint/explicit-function-return-type": "off" },
  },
  {
    files: ["**/*.html"],
    extends: [...angular.configs.templateRecommended],
    rules: {},
  },
);
