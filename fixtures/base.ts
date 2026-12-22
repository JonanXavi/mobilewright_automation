import { test as base } from '@mobilewright/test'
import { AuthScreen } from '../screens/auth/auth_screen';
import { ProductListScreen } from '../screens/product/plp_screen'
import { SettingsScreen } from '../screens/menu/settings_screen'

type BaseFixtures = {
    authScreen: AuthScreen;
    productListScreen: ProductListScreen;
    settingsScreen: SettingsScreen;
};

export const test = base.extend<BaseFixtures>({
    screen: async ({ screen }, use) => {
        await use(screen);
    },

    authScreen: async ({ screen }, use) => {
        await use(new AuthScreen(screen));
    },

    productListScreen: async ({ screen }, use) => {
        await use(new ProductListScreen(screen));
    },

    settingsScreen: async ({ screen }, use) => {
        await use(new SettingsScreen(screen));
    }
});

export { expect } from '@mobilewright/test'