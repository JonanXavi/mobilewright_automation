import { defineConfig } from 'mobilewright';

export default defineConfig({
    testDir: './tests',
    timeout: 60 * 1000,
    fullyParallel: false,
    forbidOnly: !!process.env.CI,
    retries: process.env.CI ? 1 : 2,
    workers: 1,
    use: {
        // @ts-ignore
        video: 'retain-on-failure',
        screenshot: 'only-on-failure',
    },
    reporter: [
        ['list'],
        [
            'allure-playwright',
            {
                resultsDir: 'allure-results',
                environmentInfo: {
                    Platform: 'Android',
                    Device: 'Pixel 7a (Simulator)',
                    App: 'Swag Labs Mobile App - Android',
                    node_version: process.version,
                },
            },
        ],
    ],
    projects: [
        {
            name: 'android',
            use: {
                platform: 'android',
                deviceId: process.env.ANDROID_DEVICE_ID ?? 'Pixel_7a',
                bundleId: 'com.swaglabsmobileapp',
                installApps: 'apps/android-saucelabs.apk',
            },
        },
    ],
});
