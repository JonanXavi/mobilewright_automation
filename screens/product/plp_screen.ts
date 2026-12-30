import type { Locator, Screen } from 'mobilewright';

type ProductCard = {
    card: Locator;
    title: Locator;
    price: Locator;
    addToCartButton: Locator;
    dragHandle: Locator;
};

export class ProductListScreen {
    readonly screen: Screen;
    readonly menuButton: Locator;
    readonly productsHeader: Locator;
    readonly dropZone: Locator;
    readonly cartButton: Locator;
    readonly cartCount: Locator;
    readonly productCards: Locator;

    constructor(screen: Screen) {
        this.screen = screen;
        this.menuButton = screen.getByLabel('test-Menu');
        this.productsHeader = screen.getByRole('text', { name: 'PRODUCTS' });
        this.dropZone = screen.getByLabel('test-Cart drop zone');
        this.cartButton = screen.getByLabel('test-Cart');
        this.cartCount = this.cartButton.getByText(/^\d+$/);
        this.productCards = screen.getByLabel('test-Item');
    }

    productByName(name: string): ProductCard {
        const title = this.screen.getByLabel('test-Item title').and(this.screen.getByText(name, { exact: true }));
        const card = this.productCards.filter({ has: title });

        return {
            card,
            title: card.getByLabel('test-Item title'),
            price: card.getByLabel('test-Price'),
            addToCartButton: card.getByLabel('test-ADD TO CART', { exact: true }),
            dragHandle: card.getByLabel('test-Drag Handle'),
        };
    }

    async scrollToProduct(name: string) {
        const product = this.productByName(name);
        await product.card.scrollIntoViewIfNeeded();
        return product;
    }

    async scrollToProductPrice({ price }: ProductCard) {
        await price.scrollIntoViewIfNeeded();
    }

    async tapOnProduct(name: string) {
        const { title } = await this.scrollToProduct(name);
        await title.tap();
    }

    async addProductToCart(name: string) {
        const { addToCartButton } = await this.scrollToProduct(name);
        await addToCartButton.scrollIntoViewIfNeeded();
        await addToCartButton.tap();
    }

    async addProductsToCart(names: readonly string[]) {
        for (const name of names) {
            await this.addProductToCart(name);
        }
    }

    async dragProductToCart(name: string) {
        const { dragHandle } = await this.scrollToProduct(name);
        await dragHandle.scrollIntoViewIfNeeded();

        const handle = await dragHandle.boundingBox();
        const target = await this.dropZone.boundingBox();
        const start = { x: handle.x + handle.width / 2, y: handle.y + handle.height / 2 };
        const end = { x: target.x + target.width / 2, y: target.y + target.height / 2 };

        await this.screen.gesture({
            pointers: [
                [
                    { ...start, time: 0 },
                    { x: (start.x + end.x) / 2, y: (start.y + end.y) / 2, time: 300 },
                    { ...end, time: 600 },
                ],
            ],
        });
    }

    async tapMenuButton() {
        await this.menuButton.tap();
    }

    async tapCartButton() {
        await this.cartButton.tap();
    }
}
