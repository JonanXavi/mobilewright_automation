import { type Locator, type Screen } from '@mobilewright/core';

export class ProductListScreen {
    readonly screen: Screen;
    readonly menuButton: Locator;
    readonly productsHeader: Locator;

    constructor(screen: Screen) {
        this.screen = screen;
        this.productsHeader = screen.getByRole('text', { name: 'PRODUCTS' });
        this.menuButton = screen.getByLabel('test-Menu');
    }

    async tapMenuButton() {
        await this.menuButton.tap();
    }
}