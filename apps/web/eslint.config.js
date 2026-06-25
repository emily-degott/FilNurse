import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import tseslint from 'typescript-eslint'
import { defineConfig, globalIgnores } from 'eslint/config'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      globals: globals.browser,
    },
  },
  {
    // shadcn/ui-Komponenten sind eine Copy-in-Library und bündeln bewusst
    // cva-Varianten/Hooks neben den Komponenten in derselben Datei — das
    // verletzt react-refresh/only-export-components, ist hier aber Konvention.
    files: ['src/components/ui/**/*.{ts,tsx}'],
    rules: {
      'react-refresh/only-export-components': 'off',
    },
  },
  {
    // Context+Hook-Paar (LocaleProvider/useLocale) ist idiomatisches
    // Co-Location-Pattern für React-Context, verletzt aber dieselbe Regel.
    files: ['src/lib/i18n.tsx'],
    rules: {
      'react-refresh/only-export-components': 'off',
    },
  },
])
