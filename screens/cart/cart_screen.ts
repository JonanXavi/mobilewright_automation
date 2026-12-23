import { type Locator, type Screen } from '@mobilewright/core';

export class CartScreen {
    readonly screen: Screen;
    readonly cartContent: Locator;
    readonly productRows: Locator;
    readonly deleteButton: Locator;
    readonly checkoutButton: Locator;

    constructor(screen: Screen) {
        this.screen = screen;
        this.cartContent = screen.getByLabel('test-Cart Content');
        this.productRows = this.cartContent.getByLabel('test-Item');
        this.deleteButton = this.cartContent.getByLabel('test-Delete');
        this.checkoutButton = this.cartContent.getByRole('text', { name: 'CHECKOUT' });
    }

    async swipeProduct() {
        const { x, y, width, height } = await this.productRows.first().boundingBox();
        await this.screen.swipe('left', {
            startX: x + width * 0.75,
            startY: y + height / 2,
            distance: width / 2,
        });
    }

    async tapDeleteButton() {
        await this.deleteButton.tap();
    }

    async tapCheckoutButton() {
        await this.checkoutButton.scrollIntoViewIfNeeded();
        await this.checkoutButton.tap();
    }

    async readProducts() {
        await this.swipeCart('down');
        let current = await this.readVisibleProducts();
        const products = [...current.products];

        while (true) {
            await this.swipeCart('up');
            const next = await this.readVisibleProducts();
            if (next.position === current.position) {
                return products;
            }

            const lastRead = products.at(-1);
            const lastReadIndex = next.products.findIndex(({ name, price }) =>
                name === lastRead?.name && price === lastRead.price,
            );
            products.push(...next.products.slice(lastReadIndex + 1));
            current = next;
        }
    }

    async readVisibleProducts() {
        const rows = await this.productRows.all();
        const products = [];

        for (const row of rows) {
            const details = row.getByLabel('test-Description').getByRole('text');
            const price = row.getByLabel('test-Price').getByRole('text').first();

            if (await details.count() === 2 && await price.isVisible()) {
                products.push({ name: await details.first().getText(), price: await price.getText() });
            }
        }

        const lastRow = await rows.at(-1)?.boundingBox();
        const position = JSON.stringify([lastRow, products]);
        return { products, position };
    }

    async swipeCart(direction: 'up' | 'down') {
        const { x, y, width, height } = await this.cartContent.boundingBox();
        await this.screen.swipe(direction, {
            startX: x + width / 2,
            startY: y + height / 2,
            distance: height / 4,
            duration: 500,
        });
    }
}
