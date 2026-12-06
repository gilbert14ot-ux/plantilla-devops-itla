const js = require('@eslint/js');

module.exports = [
    {
        ignores: [
            'node_modules/**',
            'coverage/**',
            'database/*.db'
        ]
    },
    {
        files: ['**/*.js'],
        ...js.configs.recommended
    },
    {
        files: ['src/**/*.js', 'tests/**/*.js', 'database/**/*.js'],
        languageOptions: {
            globals: {
                require: 'readonly',
                module: 'readonly',
                process: 'readonly',
                console: 'readonly',
                fetch: 'readonly',
                __dirname: 'readonly',
                Date: 'readonly',
                Boolean: 'readonly',
                Number: 'readonly',
                JSON: 'readonly'
            }
        }
    },
    {
        files: ['tests/**/*.js'],
        languageOptions: {
            globals: {
                describe: 'readonly',
                beforeEach: 'readonly',
                afterEach: 'readonly',
                test: 'readonly',
                expect: 'readonly',
                jest: 'readonly'
            }
        }
    }
];