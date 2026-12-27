import globals from 'globals';
import pluginJs from '@eslint/js';
import tseslint from 'typescript-eslint';

export default [
  { files: ['**/*.{js,mjs,cjs,ts}'] },
  {
    ignores: ['.github', 'bin', 'dist', 'docs', 'coverage', 'node_modules'],
  },
  { languageOptions: { globals: { ...globals.browser, ...globals.node } } },
  pluginJs.configs.recommended,
  ...tseslint.configs.recommended,
  { files: ['test/**/*.ts'], languageOptions: { globals: globals.jest } },
  {
    files: ['**/*.cjs', 'demo/**/*.js'],
    rules: { '@typescript-eslint/no-require-imports': 'off' },
  },
];
