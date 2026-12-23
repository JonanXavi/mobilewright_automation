import { test as base } from '@mobilewright/test'
import { AuthScreen } from '../screens/auth/auth_screen';
import { CartScreen } from '../screens/cart/cart_screen'
import { ProductListScreen } from '../screens/product/plp_screen'
import { ProductDetailScreen } from '../screens/product/pdp_screen'
import { SettingsScreen } from '../screens/menu/settings_screen'
import { CheckoutScreen } from '../screens/checkout/checkout_screen'

type BaseFixtures = {
    authScreen: AuthScreen;
    cartScreen: CartScreen;
    productListScreen: ProductListScreen;
    productDetailScreen: ProductDetailScreen;
    settingsScreen: SettingsScreen;
    checkoutScreen: CheckoutScreen;
};

export const test = base.extend<BaseFixtures>({
    screen: async ({ screen }, use) => {
        await use(screen);
    },

    authScreen: async ({ screen }, use) => {
        await use(new AuthScreen(screen));
    },

    cartScreen: async ({ screen }, use) => {
        await use(new CartScreen(screen));
    },

    productListScreen: async ({ screen }, use) => {
        await use(new ProductListScreen(screen));
    },

    productDetailScreen: async ({ screen }, use) => {
        await use(new ProductDetailScreen(screen));
    },

    settingsScreen: async ({ screen }, use) => {
        await use(new SettingsScreen(screen));
    },

    checkoutScreen: async ({ screen }, use) => {
        await use(new CheckoutScreen(screen));
    }
});

export { expect } from '@mobilewright/test'
