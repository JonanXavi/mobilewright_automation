import { type Locator, type Screen } from '@mobilewright/core';

export class ProductDetailScreen {
    private readonly screen: Screen;
    private readonly productScrollView: Locator;
    readonly backToProductsButton: Locator;
    readonly productName: Locator;
    readonly productDetail: Locator;
    readonly productPrice: Locator;
    readonly addToCartButton: Locator;

    constructor(screen: Screen) {
        this.screen = screen;
        this.productScrollView = screen.getByRole('list', { name: 'test-Inventory item page' });
        const details = screen.getByLabel('test-Inventory item page');
        const productText = details.getByLabel('test-Description').getByRole('text');

        this.backToProductsButton = screen.getByText('BACK TO PRODUCTS', { exact: true });
        this.productName = productText.nth(0);
        this.productDetail = productText.nth(1);
        this.productPrice = details.getByLabel('test-Price');
        this.addToCartButton = details.getByRole('text', { name: 'ADD TO CART' });
    }

    async addProductToCart() {
        const { x, y, width, height } = await this.productScrollView.boundingBox();
        await this.screen.swipe('up', {
            startX: x + width / 2,
            startY: y + height * 0.75,
            distance: height / 2,
        });
        await this.addToCartButton.tap();
    }

    async tapBackToProductsButton() {
        await this.backToProductsButton.tap();
    }
}
