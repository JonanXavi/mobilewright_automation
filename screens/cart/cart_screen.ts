import { type Locator, type Screen } from '@mobilewright/core';

export class CartScreen {
    readonly cartHeader: Locator;
    readonly productRows: Locator;

    constructor(screen: Screen) {
        this.cartHeader = screen.getByText('YOUR CART', { exact: true });
        this.productRows = screen.getByLabel('test-Cart Content').getByLabel('test-Item');
    }

    productInRow(row: Locator) {
        return {
            name: row.getByLabel('test-Description').getByRole('text').first(),
            price: row.getByLabel('test-Price').getByRole('text').first(),
        };
    }
}
