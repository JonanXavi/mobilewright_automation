import { Locator, Screen } from '@mobilewright/core';
import { hideKeyboard } from '../../utils/keyboard';

export class CheckoutScreen {
    readonly firstNameInput: Locator;
    readonly lastNameInput: Locator;
    readonly zipCodeInput: Locator;
    readonly continueButton: Locator;

    constructor(private readonly screen: Screen) {
        this.firstNameInput = screen.getByRole('textfield', { name: 'test-First Name' });
        this.lastNameInput = screen.getByRole('textfield', { name: 'test-Last Name' });
        this.zipCodeInput = screen.getByRole('textfield', { name: 'test-Zip/Postal Code' });
        this.continueButton = screen.getByRole('text', { name: 'CONTINUE' });
    }

    async typeFirstName(firstName: string) {
        await this.firstNameInput.fill(firstName);
    }

    async typeLastName(lastName: string) {
        await this.lastNameInput.fill(lastName);
    }

    async typeZipCode(zipCode: string) {
        await this.zipCodeInput.fill(zipCode);
    }

    async tapContinueButton() {
        await hideKeyboard(this.screen);
        await this.continueButton.scrollIntoViewIfNeeded();
        await this.continueButton.tap();
    }
}
