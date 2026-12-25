import babelParser from '@babel/eslint-parser';
import js from '@eslint/js';
import { analyze } from '@typescript-eslint/scope-manager';
import prettier from 'eslint-config-prettier/flat';
import { defineConfig, globalIgnores } from 'eslint/config';

const parser = {
    parseForESLint(code, options) {
        const parsed = babelParser.parseForESLint(code, options);
        return { ...parsed, scopeManager: analyze(parsed.ast, { sourceType: 'module' }) };
    },
};

export default defineConfig([
    globalIgnores(['**/*.{js,cjs,mjs}']),
    {
        files: ['{tests,screens,fixtures,utils}/**/*.ts'],
        extends: [js.configs.recommended],
        languageOptions: {
            parser,
            parserOptions: {
                requireConfigFile: false,
                babelOptions: {
                    babelrc: false,
                    configFile: false,
                    parserOpts: { plugins: ['typescript'] },
                },
            },
        },
        rules: {
            'no-undef': 'off',
            'no-duplicate-imports': 'error',
            'no-restricted-syntax': [
                'error',
                { selector: 'TSAnyKeyword', message: 'Use a specific type or unknown instead of any.' },
            ],
            'no-warning-comments': [
                'error',
                { terms: ['@ts-ignore', '@ts-nocheck', '@ts-expect-error'], location: 'start', decoration: ['*'] },
            ],
        },
    },
    prettier,
]);
