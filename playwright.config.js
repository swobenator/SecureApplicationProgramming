const { defineConfig } = require('@playwright/test');

module.exports = defineConfig({
    testDir: './tests',

    //Run tests sequentially because they share one SQlite database
    fullyParallel: false,
    workers: 1,

    reporter: [
        ['list'],
        ['html', {open: 'never'}]
    ],

    use: {
        baseURL: 'http://localhost:3000',
        browserName: 'chromium',
        trace: 'on-first-retry'
    },

    //Start the application automatically when running the tests
    webServer: {
        command: 'npm start',
        url: 'http://localhost:3000/api/health',
        reuseExistingServer: !process.env.CI,
        timeout: 60000
    }
});