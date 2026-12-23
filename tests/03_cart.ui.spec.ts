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

    test('Confirm that products can be added to the cart from the Product Detail Page (PDP)', async ({ productListScreen, productDetailScreen }) => {
        const { cartCount } = productListScreen;

        await test.step('For each desired product, navigate to its Product Detail Page (PDP), add it to the cart, and return to the Product Listing Page (PLP)', async () => {
            for (const product of products) {
                await productListScreen.tapOnProduct(product.name);
                await productDetailScreen.addProductToCart();
                await productDetailScreen.tapBackToProductsButton();
            }
        });

        await test.step('Verify that the cart icon reflects the correct number of items added', async () => {
            await expect(cartCount).toBeVisible();
            await expect(cartCount).toHaveText(String(products.length));
        });
    });

    test('Confirm that dragging products to the cart correctly updates the cart count', async ({ productListScreen, cartScreen }) => {
        await test.step('Select and drag multiple products into the shopping cart using drag and drop', async () => {
            for (const product of products) {
                await productListScreen.dragProductToCart(product.name);
            }
        });

        await test.step('Click the cart icon to open the shopping cart', async () => {
            await productListScreen.tapCartButton();
        });

        await test.step('Verify that the cart contains the requested product names', async () => {
            const actualProducts = await cartScreen.readProducts();
            const expectedProducts = products.map(({ name, price }) => ({ name, price: `$${price}` }));
            const byName = (a: { name: string }, b: { name: string }) => a.name.localeCompare(b.name);
            expect(actualProducts.sort(byName)).toEqual(expectedProducts.sort(byName));
        });
    });

    test('Confirm that products can be removed from the cart using the swipe gesture', async ({ productListScreen, cartScreen }) => {
        await test.step('Add one or more products to the shopping cart from the Product Listing Page (PLP)', async () => {
            for (const product of products) {
                await productListScreen.addProductToCart(product.name);
            }
        });

        await test.step('Click the cart icon to open the shopping cart', async () => {
            await productListScreen.tapCartButton();
        });

        await test.step('For each product in the cart: swipe to reveal the delete icon and tap it to remove the product', async () => {
            for (let removed = 0; removed < products.length; removed++) {
                await cartScreen.swipeProduct();
                await cartScreen.tapDeleteButton();
            }
        });

        await test.step('Verify that the shopping cart is empty', async () => {
            await expect(cartScreen.productRows).toHaveCount(0);
        });
    });
});
