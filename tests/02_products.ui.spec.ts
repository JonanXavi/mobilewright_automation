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

    test('Confirm that product details are correctly displayed on the Product Detail Page (PDP)', async ({ productListScreen, productDetailScreen }) => {
        const { productName, productDetail, productPrice } = productDetailScreen;

        for (const product of products) {
            await test.step(`Click on ${product.name} to open its Product Detail Page (PDP)`, async () => {
                await productListScreen.tapOnProduct(product.name);
            });

            await test.step(`Verify the detail name for ${product.name}`, async () => {
                await expect(productName).toBeVisible();
                await expect(productName).toHaveText(product.name);
            });

            await test.step(`Verify the description for ${product.name}`, async () => {
                await expect(productDetail).toBeVisible();
                await expect(productDetail).toHaveText(product.description);
            });

            await test.step(`Verify the detail price for ${product.name}`, async () => {
                await productPrice.scrollIntoViewIfNeeded();
                await expect(productPrice).toBeVisible();
                await expect(productPrice).toHaveText(`$${product.price}`);
            });

            await test.step('Return to the Product Listing Page (PLP)', async () => {
                await productDetailScreen.tapBackToProductsButton();
            });
        }
    });
});
