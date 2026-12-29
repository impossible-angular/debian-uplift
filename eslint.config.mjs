import js from '@eslint/js'
import { defineConfig, globalIgnores } from 'eslint/config'
import tseslint from 'typescript-eslint'

export default defineConfig([
    globalIgnores(['node_modules/', '*.tsbuildinfo', 'dist/']),
    js.configs.recommended,
    ...tseslint.configs.recommended,
    {
        files: ['src/**/*.ts'],
        languageOptions: {
            parserOptions: {
                projectService: true,
                tsconfigRootDir: import.meta.dirname,
            },
        },
        rules: {
            'no-restricted-syntax': [
                'error',
                {
                    selector: 'IfStatement[consequent.type!="BlockStatement"]',
                    message: 'Single-line/braceless if statements are not allowed; use braced blocks.',
                },
                {
                    selector: 'TSEnumDeclaration',
                    message: 'Enums are not allowed under erasableSyntaxOnly.',
                },
                {
                    selector: 'TSModuleDeclaration',
                    message: 'Namespaces/modules are not allowed under erasableSyntaxOnly.',
                },
            ],
            '@typescript-eslint/consistent-type-imports': [
                'error',
                { prefer: 'type-imports', fixStyle: 'separate-type-imports' },
            ],
            'no-restricted-imports': [
                'error',
                {
                    patterns: [
                        {
                            group: ['.*'],
                            importNames: ['*'],
                            message: 'Relative imports must use explicit .ts extensions.',
                        },
                    ],
                },
            ],
        },
    },
    {
        files: ['scripts/**/*.mjs', 'eslint.config.mjs'],
        rules: {
            semi: ['error', 'never'],
            curly: ['error', 'all'],
        },
    },
])
