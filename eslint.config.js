import js from '@eslint/js';
import globals from 'globals';

export default [
  { ignores: ['node_modules/', 'test/fixtures/'] },
  js.configs.recommended,
  {
    languageOptions: {
      ecmaVersion: 2024,
      sourceType: 'module',
      globals: { ...globals.node }
    },
    rules: {
      'no-lonely-if': 'error',
      'yoda': ['error', 'never', { exceptRange: true }],
      'prefer-const': ['error', { destructuring: 'all' }],
      'no-var': 'error'
    }
  }
];
