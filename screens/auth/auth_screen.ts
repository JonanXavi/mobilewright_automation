import { type Locator, type Screen } from '@mobilewright/core';
import { hideKeyboard } from '../../utils/keyboard';

export class AuthScreen {
    readonly screen: Screen;
    readonly authComponents: Locator;
    readonly usernameInput: Locator;
    readonly passwordInput: Locator;
    readonly loginButton: Locator;
    readonly errorMessage: Locator;
    readonly standardUserCredentials: Locator;

    constructor(screen: Screen) {
        this.screen = screen;
        this.authComponents = screen.getByRole('list', { name: 'test-Login' });
        this.usernameInput = screen.getByRole('textfield', { name: 'test-Username' });
        this.passwordInput = screen.getByRole('textfield', { name: 'test-Password' });
        this.loginButton = screen.getByRole('text', { name: 'LOGIN' });
        this.errorMessage = screen.getByLabel('test-Error message').getByRole('text');
        this.standardUserCredentials = screen.getByRole('text', { name: 'standard_user' });
    }

    async typeUsername(username: string) {
        await this.usernameInput.tap();
        await this.usernameInput.fill(username, { mask: true });
    }

    async typePassword(password: string) {
        await this.passwordInput.tap();
        await this.passwordInput.fill(password, { mask: true });
    }

    async tapLoginButton() {
        await this.loginButton.tap();
        await hideKeyboard(this.screen);
    }

    async login () {
        await this.standardUserCredentials.tap();
        await this.tapLoginButton();
    }
}