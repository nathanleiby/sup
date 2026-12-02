module.exports = {
  root: true,
  env: { browser: true, es2020: true },
  extends: [
    'eslint:recommended',
    'plugin:@typescript-eslint/recommended',
    'plugin:react-hooks/recommended',
  ],
  // Vendored copy of dexie-react-hooks; not our code. Replace with the npm
  // package when Dexie is upgraded (see docs/03-architecture.md, tech debt).
  ignorePatterns: ['dist', 'src/dexie-react-hooks/**'],
  parser: '@typescript-eslint/parser',
  parserOptions: { ecmaVersion: 'latest', sourceType: 'module' },
  plugins: ['react-refresh'],
  rules: {
    'react-refresh/only-export-components': 'warn',
    // Dexie row types declare `id?: string` because ids are generated on
    // insert, so rows read back from the DB need `row.id!`. Allowed until the
    // row types are split into Insert vs Stored shapes.
    '@typescript-eslint/no-non-null-assertion': 'off',
  },
}
