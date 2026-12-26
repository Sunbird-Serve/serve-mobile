const { defineConfig, globalIgnores } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');

// Architectural boundaries. These patterns give early feedback in the editor and in lint.
// The authoritative check is `npm run check:boundaries`.
const deepImportPattern = {
  group: ['@serve/*/*'],
  message:
    'Import shared packages through their public entry point (for example "@serve/ui"), not through internal paths.',
};
const reactNativeDeepImportPattern = {
  group: ['react-native/Libraries/**'],
  message: 'Deep imports from react-native internals are not allowed (Strict TypeScript API).',
};
// The CSS entry of react-native-svg pulls in css-select, css-what and domutils, which have open
// advisories (see docs/security/dependency-audit.md). Nothing uses it. Keep it out of the bundle.
const svgCssPattern = {
  group: ['react-native-svg/css', 'react-native-svg/css/**', 'css-select', 'css-what', 'domutils'],
  message:
    'Do not use react-native-svg/css or its CSS libraries. They carry open security advisories. See docs/security/dependency-audit.md.',
};

const appPackagePattern = {
  group: ['@serve/app-*'],
  message: 'Applications must not be imported as packages.',
};

module.exports = defineConfig([
  globalIgnores([
    '**/node_modules/**',
    '**/dist/**',
    '**/.expo/**',
    'apps/*/ios/**',
    'apps/*/android/**',
    'tools/boundaries/fixtures/**',
  ]),
  expoConfig,
  {
    files: ['apps/**/*.{ts,tsx,js,jsx}', 'packages/**/*.{ts,tsx,js,jsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        { patterns: [deepImportPattern, reactNativeDeepImportPattern, svgCssPattern] },
      ],
    },
  },
  {
    files: ['apps/serve/**/*.{ts,tsx,js,jsx}'],
    rules: {
      // The @/ alias is declared in apps/serve/tsconfig.json. TypeScript, Metro and Jest resolve it,
      // the import plugin does not.
      'import/no-unresolved': ['error', { ignore: ['^@/'] }],
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            deepImportPattern,
            reactNativeDeepImportPattern,
            svgCssPattern,
            appPackagePattern,
            {
              group: ['**/serve-hub/**', '**/apps/serve-hub/**'],
              message: 'The SERVE app must not import from the SERVE Hub app.',
            },
          ],
        },
      ],
    },
  },
  {
    files: ['apps/serve-hub/**/*.{ts,tsx,js,jsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            deepImportPattern,
            reactNativeDeepImportPattern,
            svgCssPattern,
            appPackagePattern,
            {
              group: ['**/apps/serve/**'],
              message: 'The SERVE Hub app must not import from the SERVE app.',
            },
          ],
        },
      ],
    },
  },
  {
    files: ['packages/**/*.{ts,tsx,js,jsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            deepImportPattern,
            reactNativeDeepImportPattern,
            svgCssPattern,
            appPackagePattern,
            {
              group: ['**/apps/**'],
              message: 'Shared packages must not import from applications.',
            },
          ],
        },
      ],
    },
  },
  {
    files: ['**/*.mjs', 'eslint.config.js'],
    languageOptions: {
      globals: {
        require: 'readonly',
        module: 'writable',
        process: 'readonly',
        console: 'readonly',
        __dirname: 'readonly',
      },
    },
  },
]);
