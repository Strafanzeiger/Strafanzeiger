module.exports = {
  env: { browser: true, es2022: true, webextensions: true },
  extends: [
    "eslint:recommended",
    "plugin:promise/recommended",
    "plugin:import/recommended",
    "plugin:jsdoc/recommended",
    "prettier"
  ],
  plugins: ["promise", "import", "jsdoc"],
  parserOptions: { ecmaVersion: "latest", sourceType: "module" },
  rules: {
    "no-var": "error",
    "prefer-const": "error",
    eqeqeq: ["error", "always"],
    "no-implicit-coercion": "error",
    "promise/catch-or-return": "error",
    "promise/no-return-wrap": "error",
    "import/no-unresolved": "off",
    "jsdoc/require-param": "warn",
    "jsdoc/require-returns": "off"
  },
  settings: { jsdoc: { mode: "typescript" } },
  ignorePatterns: ["build/**"]
}
