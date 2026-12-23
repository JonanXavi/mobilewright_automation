import { Locator, Screen } from '@mobilewright/core';

export class CheckoutScreen {
    readonly firstNameInput: Locator;
    readonly lastNameInput: Locator;
    readonly zipCodeInput: Locator;
    readonly continueButton: Locator;
    readonly finishButton: Locator;
    readonly confirmationMessage: Locator;

    constructor(screen: Screen) {
        this.firstNameInput = screen.getByRole('textfield', { name: 'test-First Name' });
        this.lastNameInput = screen.getByRole('textfield', { name: 'test-Last Name' });
        this.zipCodeInput = screen.getByRole('textfield', { name: 'test-Zip/Postal Code' });
        this.continueButton = screen.getByRole('text', { name: 'CONTINUE' });
        this.finishButton = screen.getByRole('text', { name: 'FINISH' });
        this.confirmationMessage = screen.getByLabel('test-CHECKOUT: COMPLETE!')
            .getByText('THANK YOU FOR YOU ORDER');
    }

    async typeFirstName(firstName: string) {
        await this.firstNameInput.tap();
        await this.firstNameInput.fill(firstName);
    }

    async typeLastName(lastName: string) {
        await this.lastNameInput.tap();
        await this.lastNameInput.fill(lastName);
    }

    async typeZipCode(zipCode: string) {
        await this.zipCodeInput.tap();
        await this.zipCodeInput.fill(zipCode);
    }

    async tapContinueButton() {
        await this.continueButton.scrollIntoViewIfNeeded();
        await this.continueButton.tap();
    }

    async tapFinishButton() {
        await this.finishButton.scrollIntoViewIfNeeded();
        await this.finishButton.tap();
    }
}
