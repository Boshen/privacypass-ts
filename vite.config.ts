import cloudflare from '@cloudflare/oxlint-config/vite-plus';
import { defineConfig } from 'vite-plus';

// Vitest needs `Map.groupBy` to print failures. Node.js 20, which CI covers, does not have it.
if (!('groupBy' in Map)) {
    Object.assign(Map, {
        groupBy<K, T>(items: Iterable<T>, getKey: (item: T) => K) {
            const groups = new Map<K, T[]>();
            for (const item of items) {
                const key = getKey(item);
                groups.set(key, [...(groups.get(key) ?? []), item]);
            }
            return groups;
        },
    });
}

export default defineConfig({
    // The npm scripts call these tasks.
    run: {
        tasks: {
            // `--force` writes every file, otherwise the cache only keeps the files that changed.
            // `vp pack` does not run on Node.js 20, which CI covers.
            'build:lib': 'tsc -b --force',
            // The examples use the published JavaScript, so they need a build.
            'run:examples': {
                command: ['tsc -b examples', 'node ./lib/examples/index.js'],
                dependsOn: ['build:lib'],
                cache: false,
            },
        },
    },
    test: {
        exclude: ['lib/**', 'node_modules/**'],
        setupFiles: ['./test/vitest.setup-file.ts'],
        coverage: { enabled: true },
        testTimeout: 10_000,
    },
    fmt: {
        semi: true,
        trailingComma: 'all',
        singleQuote: true,
        printWidth: 100,
        tabWidth: 4,
        // Only TypeScript sources are formatted.
        ignorePatterns: ['**/*.{json,md,mjs,toml,yml}'],
    },
    lint: {
        extends: [cloudflare],
        env: cloudflare.env,
        jsPlugins: [
            { name: 'vite-plus', specifier: 'vite-plus/oxlint-plugin' },
            'eslint-plugin-security',
        ],
        ignorePatterns: [...cloudflare.ignorePatterns, 'coverage/**', 'lib/**'],
        rules: {
            'vite-plus/prefer-vite-plus-imports': 'error',

            // Style only.
            'typescript/array-type': 'off',
            'unicorn/catch-error-name': 'off',
            'unicorn/consistent-function-scoping': 'off',
            'unicorn/no-typeof-undefined': 'off',
            'unicorn/numeric-separators-style': 'off',
            'unicorn/prefer-at': 'off',
            'unicorn/prefer-number-properties': 'off',
            'unicorn/prefer-set-has': 'off',
            'unicorn/prefer-string-raw': 'off',
            'unicorn/prefer-string-replace-all': 'off',
            'unicorn/prefer-string-slice': 'off',

            // Issuers are told apart by class, and `asn1js` and `quicvarint` are used as namespaces.
            '@nkzw/no-instanceof': 'off',
            'import/no-namespace': 'off',

            // Parsers advance `offset` after every field, including the last one.
            'eslint/no-useless-assignment': 'off',

            // WebCrypto and `Uint8Array.buffer` are typed too widely, so narrowing needs an assertion.
            'typescript/no-unsafe-type-assertion': 'off',

            // Rules this project already enforced that are not in the preset.
            'eslint/no-constant-condition': ['error', { checkLoops: 'all' }],
            'eslint/no-unused-vars': [
                'error',
                {
                    args: 'all',
                    argsIgnorePattern: '^_',
                    caughtErrors: 'all',
                    varsIgnorePattern: '^_',
                },
            ],
            'eslint/no-useless-constructor': 'error',
            'security/detect-bidi-characters': 'warn',
            'security/detect-buffer-noassert': 'warn',
            'security/detect-child-process': 'warn',
            'security/detect-disable-mustache-escape': 'warn',
            'security/detect-eval-with-expression': 'warn',
            'security/detect-new-buffer': 'warn',
            'security/detect-no-csrf-before-method-override': 'warn',
            'security/detect-non-literal-fs-filename': 'warn',
            'security/detect-non-literal-regexp': 'warn',
            'security/detect-non-literal-require': 'warn',
            'security/detect-object-injection': 'warn',
            'security/detect-possible-timing-attacks': 'warn',
            'security/detect-pseudoRandomBytes': 'warn',
            'security/detect-unsafe-regex': 'warn',
            'typescript/await-thenable': 'error',
            'typescript/ban-ts-comment': ['error', { minimumDescriptionLength: 10 }],
            'typescript/consistent-type-exports': 'error',
            'typescript/no-base-to-string': 'error',
            'typescript/no-confusing-void-expression': 'error',
            'typescript/no-deprecated': 'error',
            'typescript/no-dynamic-delete': 'error',
            'typescript/no-extraneous-class': 'error',
            'typescript/no-implied-eval': 'error',
            'typescript/no-invalid-void-type': 'error',
            'typescript/no-meaningless-void-operator': 'error',
            'typescript/no-mixed-enums': 'error',
            'typescript/no-namespace': 'warn',
            'typescript/no-redundant-type-constituents': 'error',
            'typescript/no-this-alias': 'error',
            'typescript/no-unnecessary-boolean-literal-compare': 'error',
            'typescript/no-unnecessary-condition': 'error',
            'typescript/no-unnecessary-template-expression': 'error',
            'typescript/no-unnecessary-type-arguments': 'error',
            'typescript/no-unnecessary-type-parameters': 'error',
            'typescript/no-unsafe-enum-comparison': 'error',
            'typescript/prefer-literal-enum-member': 'error',
            'typescript/prefer-promise-reject-errors': 'error',
            'typescript/prefer-reduce-type-parameter': 'error',
            'typescript/prefer-return-this-type': 'error',
            'typescript/related-getter-setter-pairs': 'error',
            'typescript/require-await': 'error',
            'typescript/restrict-plus-operands': [
                'error',
                {
                    allowAny: false,
                    allowBoolean: false,
                    allowNullish: false,
                    allowNumberAndString: false,
                    allowRegExp: false,
                },
            ],
            'typescript/unified-signatures': 'error',
            'vitest/expect-expect': 'error',
            'vitest/no-commented-out-tests': 'error',
            'vitest/no-identical-title': 'error',
            'vitest/no-import-node-test': 'error',
            'vitest/require-local-test-context-for-concurrent-snapshots': 'error',
            'vitest/valid-describe-callback': 'error',
            'vitest/valid-expect': 'error',
            'vitest/valid-title': 'error',
        },
        overrides: [
            {
                // The preset relaxes these in tests, but this project already enforced them there.
                files: ['test/**'],
                rules: {
                    'typescript/no-explicit-any': 'error',
                    'typescript/no-non-null-assertion': 'error',
                    'typescript/no-unsafe-argument': 'error',
                    'typescript/no-unsafe-assignment': 'error',
                    'typescript/no-unsafe-member-access': 'error',
                    'typescript/only-throw-error': 'error',
                    'typescript/unbound-method': 'error',
                },
            },
        ],
    },
});
