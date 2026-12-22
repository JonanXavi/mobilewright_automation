import { defineConfig } from 'mobilewright';

export default defineConfig({
    testDir: './tests',
    timeout: 60 * 1000,
    fullyParallel: true,
    forbidOnly: !!process.env.CI,
    retries: process.env.CI ? 1 : 2,
    workers: process.env.CI ? 1 : 1,
    bundleId: 'com.swaglabsmobileapp',
    use: {
        video: 'retain-on-failure'
    },
    reporter: [['html', { open: 'never' }]],
    projects: [
        {
            name: 'android',
            use: {
                platform: 'android',
                installApps: 'apps/android-saucelabs.apk',
                deviceName: 'Pixel_7a'
            },
        },
    ],
});
