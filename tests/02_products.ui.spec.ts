import { test, expect } from '../fixtures/base';
import * as allure from 'allure-js-commons';
import products from '../data/products.json';

test.describe('Validate the correct behavior of the products on the app', { tag: '@ui' }, () => {
    test.beforeEach(async ({ authScreen }) => {
        await allure.owner('Jonathan Fernández');
        await allure.tags('Products');

        await authScreen.login();
    });

    test('Confirm that all products are properly displayed on the Product Listing Page (PLP)', async ({ productListScreen }) => {
        await allure.severity('critical');
        await allure.description('Verifies the names and prices of all products on the Product Listing Page.');

        for (const product of products) {
            const productCard = await productListScreen.scrollToProduct(product.name);

            await test.step(`Verify the listing name for ${product.name}`, async () => {
                await expect(productCard.title).toBeVisible();
                await expect(productCard.title).toHaveText(product.name);
            });

            await test.step(`Verify the listing price for ${product.name}`, async () => {
                await productListScreen.scrollToProductPrice(productCard);
                await expect(productCard.price).toBeVisible();
                await expect(productCard.price).toHaveText(`$${product.price}`);
            });
        }
    });

    test('Confirm that product details are correctly displayed on the Product Detail Page (PDP)', async ({
        productListScreen,
        productDetailScreen,
    }) => {
        await allure.severity('critical');
        await allure.description('Verifies the product name, description, and price on each Product Detail Page.');

        const { productName, productDescription, productPrice } = productDetailScreen;

        for (const product of products) {
            await test.step(`Click on ${product.name} to open its Product Detail Page (PDP)`, async () => {
                await productListScreen.tapOnProduct(product.name);
            });

            await test.step(`Verify the detail name for ${product.name}`, async () => {
                await expect(productName).toBeVisible();
                await expect(productName).toHaveText(product.name);
            });

            await test.step(`Verify the description for ${product.name}`, async () => {
                await expect(productDescription).toBeVisible();
                await expect(productDescription).toHaveText(product.description);
            });

            await test.step(`Verify the detail price for ${product.name}`, async () => {
                await productDetailScreen.scrollToProductPrice();
                await expect(productPrice).toBeVisible();
                await expect(productPrice).toHaveText(`$${product.price}`);
            });

            await test.step('Return to the Product Listing Page (PLP)', async () => {
                await productDetailScreen.tapBackToProductsButton();
            });
        }
    });
});
