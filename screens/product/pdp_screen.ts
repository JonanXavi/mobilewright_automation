import { type Locator, type Screen } from '@mobilewright/core';

export class ProductDetailScreen {
    readonly backToProductsButton: Locator;
    readonly productName: Locator;
    readonly productDetail: Locator;
    readonly productPrice: Locator;

    constructor(screen: Screen) {
        const details = screen.getByLabel('test-Inventory item page');
        const productText = details.getByLabel('test-Description').getByRole('text');

        this.backToProductsButton = screen.getByText('BACK TO PRODUCTS', { exact: true });
        this.productName = productText.nth(0);
        this.productDetail = productText.nth(1);
        this.productPrice = details.getByLabel('test-Price');
    }

    async tapBackToProductsButton() {
        await this.backToProductsButton.tap();
    }
}
