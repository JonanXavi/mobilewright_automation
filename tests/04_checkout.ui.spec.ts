import { test, expect } from '../fixtures/base';

test.describe('Verify that the checkout functionality on the app works correctly', { tag: '@ui' }, () => {
    test.beforeEach(async ({ authScreen }) => {
        await authScreen.login();
    });

    test('Ensure that a user can complete a purchase successfully through the app', async ({}) => {
        await test.step('', async () => {
        });
    });
});