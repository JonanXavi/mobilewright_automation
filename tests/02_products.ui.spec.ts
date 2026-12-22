import { test, expect } from '../fixtures/base';
import products from '../data/products.json';

test.describe('Validate the correct behavior of the products on the app', { tag: '@ui' }, () => {
    test.beforeEach(async ({ authScreen }) => {
        await authScreen.login();
    });

    test.only('Confirm that all products are properly displayed on the Product Listing Page (PLP)', async ({ screen, productListScreen }) => {
        /*for (const product of products) {
            await test.step(`Verify the listing name for ${product.name}`, async () => {
            });
        }*/
    });

    /*test('', async ({ authPage }) => {
        await test.step('', async () => {
        });
    });*/
});