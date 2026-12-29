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
                {
                    selector: 'CallExpression > CallExpression',
                    message:
                        'Do not invoke a function inside another function argument list; assign to a local variable first.',
                },
                {
                    selector: 'CallExpression > AwaitExpression',
                    message: 'Do not await inside a function argument list; assign to a local variable first.',
                },
                {
                    selector:
                        'BlockStatement > VariableDeclaration[declarations.length=1] + ReturnStatement[argument.type="Identifier"]',
                    message:
                        'Avoid assigning to a variable solely to return it on the next line; return the expression directly.',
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
                        {
                            group: ['**/core', '**/core/**', '../core', '../core/**', '../../core', '../../core/**'],
                            message: 'src/helpers/ must remain pure and cannot import from src/core/.',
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
