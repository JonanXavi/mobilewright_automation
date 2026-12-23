import { test, expect } from '../fixtures/base';
import products from '../data/products.json';

test.describe('Validate the correct behavior of the cart functionality on the app', { tag: '@ui' }, () => {
    test.beforeEach(async ({ authScreen }) => {
        await authScreen.login();
    });

    test('Confirm that products can be added to the cart from the Product Listing Page (PLP)', async ({ productListScreen }) => {
        const { cartCount } = productListScreen;

        await test.step('Add one or more products to the shopping cart from the Product Listing Page (PLP)', async () => {
            for (const product of products) {
                await productListScreen.addProductToCart(product.name);
            }
        });

        await test.step('Verify that the cart icon reflects the correct number of items added', async () => {
            await expect(cartCount).toBeVisible();
            await expect(cartCount).toHaveText(String(products.length));
        });
    });

    test('Confirm that products can be added to the cart from the Product Detail Page (PDP)', async ({ }) => {
        await test.step('', async () => {
        });
    });
});
