import { test, expect } from '../fixtures/base';
import products from '../data/products.json';

test.describe('Validate the correct behavior of the products on the app', { tag: '@ui' }, () => {
    test.beforeEach(async ({ authScreen }) => {
        await authScreen.login();
    });

    test('Confirm that all products are properly displayed on the Product Listing Page (PLP)', async ({ productListScreen }) => {
        for (const product of products) {
            const { title, price } = await productListScreen.scrollToProduct(product.name);

            await test.step(`Verify the listing name for ${product.name}`, async () => {
                await expect(title).toBeVisible();
                await expect(title).toHaveText(product.name);
            });

            await test.step(`Verify the listing price for ${product.name}`, async () => {
                await price.scrollIntoViewIfNeeded();
                await expect(price).toBeVisible();
                await expect(price).toHaveText(`$${product.price}`);
            });
        }
    });
});
