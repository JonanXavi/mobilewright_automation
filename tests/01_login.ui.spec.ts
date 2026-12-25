import { test, expect } from '../fixtures/base';
import * as allure from 'allure-js-commons';
import users from '../data/users.json';

test.describe('Validate the correct behavior of the login functionality on the app', { tag: '@ui' }, () => {
    test.beforeEach(async () => {
        await allure.owner('Jonathan Fernández');
        await allure.tags('Authentication');
    });

    test('Confirm that the username field is validated as required in the login form', async ({ authScreen }) => {
        await allure.severity('minor');
        await allure.description('Displays an error message when the username field is left empty');

        await test.step('Tap the "Login" button without entering any credentials', async () => {
            await authScreen.tapLoginButton();
        });

        await test.step('Verify that the "Username is required" validation message is displayed', async () => {
            const errorMessage = authScreen.errorMessage;
            await expect(errorMessage).toBeVisible();
            await expect(errorMessage).toContainText('Username is required');
        });
    });

    test('Confirm that the password field is validated as required in the login form', async ({ authScreen }) => {
        await allure.severity('minor');
        await allure.description('Displays an error message when the password field is left empty');

        const userData = users.validUser;

        await test.step('Enter a valid username in the login form', async () => {
            await authScreen.typeUsername(userData.username);
        });

        await test.step('Click the "Login" button without entering a password', async () => {
            await authScreen.tapLoginButton();
        });

        await test.step('Verify that the "Password is required" validation message is displayed', async () => {
            const errorMessage = authScreen.errorMessage;
            await expect(errorMessage).toBeVisible();
            await expect(errorMessage).toHaveText('Password is required');
        });
    });

    test('Confirm that login is rejected when using invalid credentials', async ({ authScreen }) => {
        await allure.severity('critical');
        await allure.description('Prevents login when the provided credentials are incorrect');

        const userData = users.invalidUser;

        await test.step('Enter invalid username and/or password in the login form', async () => {
            await authScreen.typeUsername(userData.username);
            await authScreen.typePassword(userData.password);
        });

        await test.step('Click the "Login" button', async () => {
            await authScreen.tapLoginButton();
        });

        await test.step('Verify that access is denied and an appropriate error message is displayed', async () => {
            const errorMessage = authScreen.errorMessage;
            await expect(errorMessage).toBeVisible();
            await expect(errorMessage).toHaveText('Username and password do not match any user in this service.');
        });
    });

    test('Confirm that login is rejected for a locked user account', async ({ authScreen }) => {
        await allure.severity('critical');
        await allure.description('Verifies that a locked user cannot log in');

        const userData = users.lockedUser;

        await test.step('Enter valid credentials for a locked user in the login form', async () => {
            await authScreen.typeUsername(userData.username);
            await authScreen.typePassword(userData.password);
        });

        await test.step('lick the "Login" button', async () => {
            await authScreen.tapLoginButton();
        });

        await test.step('Verify that access is denied and a corresponding error message is displayed', async () => {
            const errorMessage = authScreen.errorMessage;
            await expect(errorMessage).toBeVisible();
            await expect(errorMessage).toHaveText('Sorry, this user has been locked out.');
        });
    });

    test('Confirm that a registered user can successfully login', async ({ authScreen, productListScreen }) => {
        await allure.severity('blocker');
        await allure.description('Allows a registered user to log in successfully');

        const userData = users.validUser;

        await test.step('Enter valid credentials for a registered user in the login form', async () => {
            await authScreen.typeUsername(userData.username);
            await authScreen.typePassword(userData.password);
        });

        await test.step('Click the "Login" button', async () => {
            await authScreen.tapLoginButton();
        });

        await test.step('Verify that the PRODUCTS header is visible and enabled', async () => {
            await expect(productListScreen.productsHeader).toBeVisible();
            await expect(productListScreen.productsHeader).toBeEnabled();
        });
    });

    test('Confirm that the user is successfully logged out of the session', async ({ authScreen, productListScreen, settingsScreen }) => {
        await allure.severity('critical');
        await allure.description('Logs out the user and redirects them to the login page');

        await test.step('Log in using valid credentials', async () => {
            await authScreen.login();
        });

        await test.step('Open the navigation menu by clicking the menu button', async () => {
            await productListScreen.tapMenuButton();
        });

        await test.step('Select the "Logout" option from the menu', async () => {
            await settingsScreen.tapLogoutOption();
        });

        await test.step('Verify that the user is redirected to the login page and the application logo is visible', async () => {
            await expect(authScreen.authComponents).toBeVisible();
        });
    });
});
