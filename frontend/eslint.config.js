import js from '@eslint/js';
import globals from 'globals';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';
import tseslint from 'typescript-eslint';

export default tseslint.config(
  { ignores: ['dist'] },
  {
    extends: [js.configs.recommended, ...tseslint.configs.recommended],
    files: ['**/*.{ts,tsx}'],
    languageOptions: {
      ecmaVersion: 2020,
      globals: globals.browser,
    },
    plugins: {
      'react-hooks': reactHooks,
      'react-refresh': reactRefresh,
    },
    rules: {
      ...reactHooks.configs.recommended.rules,
      'react-refresh/only-export-components': [
        'warn',
        { allowConstantExport: true },
      ],
      '@typescript-eslint/no-unused-vars': 'off',
      '@typescript-eslint/no-explicit-any': 'off',
    },
  },
  {
    files: ['src/features/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-syntax': [
        'error',
        {
          selector:
            "Program > :matches(ExportNamedDeclaration, ExportAllDeclaration)[source.value=/^\\.\\/(types|hooks|utils|store)/]",
          message:
            'features modules must not re-export types/hooks/utils/store — import from @/regionAPI instead.',
        },
      ],
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['**/features/**/hooks/*', '**/features/**/utils/*', '**/features/**/types', '**/features/**/store/*'],
              message: 'Import hooks/utils/types/store from @/regionAPI, not from features.',
            },
            {
              group: ['@/middleware/http', '@/middleware/http/*', '**/middleware/http', '**/middleware/http/*'],
              message: 'Features must not import HTTP middleware — use @/regionAPI hooks instead.',
            },
            {
              group: ['@/regionAPI/shared/fetch', '@/regionAPI/shared/fetch/*'],
              message: 'Features must not call requestJson directly — use @/regionAPI entity hooks.',
            },
          ],
        },
      ],
    },
  },
);
