import { test, expect } from '../fixtures/base';
import { generateUserData } from '../utils/testdata';
import * as allure from 'allure-js-commons';
import products from '../data/products.json';

test.describe('Verify that the checkout functionality on the app works correctly', { tag: '@ui' }, () => {
    test.beforeEach(async ({ authScreen }) => {
        await allure.owner('Jonathan Fernández');
        await allure.tags('Checkout');

        await authScreen.login();
    });

    test('Ensure that a user can complete a purchase successfully through the app', async ({
        productListScreen,
        cartScreen,
        checkoutScreen,
    }) => {
        await allure.severity('blocker');
        await allure.description(
            'Opens the shopping cart, submits the checkout form, and completes the purchase from the checkout overview.',
        );

        await test.step('Add four products to the shopping cart', async () => {
            const productNames = products.slice(0, 4).map(({ name }) => name);
            await productListScreen.addProductsToCart(productNames);
        });

        await test.step('Click the cart icon to open the shopping cart', async () => {
            await productListScreen.tapCartButton();
        });

        await test.step('Click the "Checkout" button', async () => {
            await cartScreen.tapCheckoutButton();
        });

        await test.step('Enter all required information in the "Checkout Information" form', async () => {
            const { firstName, lastName, zip } = generateUserData();
            await checkoutScreen.typeFirstName(firstName);
            await checkoutScreen.typeLastName(lastName);
            await checkoutScreen.typeZipCode(zip);
        });

        await test.step('Click the "Continue" button to proceed to the Checkout Overview', async () => {
            await checkoutScreen.tapContinueButton();
        });

        await test.step('Click the "Finish" button to complete the purchase', async () => {
            await checkoutScreen.tapFinishButton();
        });

        await test.step('Verify that the order is successfully created and a confirmation message is displayed', async () => {
            await expect(checkoutScreen.confirmationMessage).toBeVisible();
        });
    });
});
