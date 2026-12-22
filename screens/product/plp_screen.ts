import { type Locator, type Screen } from '@mobilewright/core';

export class ProductListScreen {
    readonly screen: Screen;
    readonly menuButton: Locator;
    readonly productsHeader: Locator;
    readonly productCards: Locator;

    constructor(screen: Screen) {
        this.screen = screen;
        this.menuButton = screen.getByLabel('test-Menu');
        this.productsHeader = screen.getByRole('text', { name: 'PRODUCTS' });
        this.productCards = screen.getByLabel('test-Item');
    }

    productByName(name: string) {
        const title = this.screen.getByLabel('test-Item title')
            .and(this.screen.getByText(name, { exact: true }));
        const card = this.productCards.filter({ has: title });

        return {
            card,
            title: card.getByLabel('test-Item title'),
            price: card.getByLabel('test-Price'),
        };
    }

    async scrollToProduct(name: string) {
        const product = this.productByName(name);
        await product.card.scrollIntoViewIfNeeded();
        return product;
    }

    async tapOnProduct(name: string) {
        const { title } = await this.scrollToProduct(name);
        await title.tap();
    }

    async tapMenuButton() {
        await this.menuButton.tap();
    }
}
