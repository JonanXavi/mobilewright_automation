import type { Locator, Screen } from 'mobilewright';

export class AuthScreen {
    readonly loginForm: Locator;
    readonly usernameInput: Locator;
    readonly passwordInput: Locator;
    readonly loginButton: Locator;
    readonly errorMessage: Locator;
    readonly standardUserCredentials: Locator;

    constructor(screen: Screen) {
        this.loginForm = screen.getByRole('list', { name: 'test-Login' });
        this.usernameInput = screen.getByRole('textfield', { name: 'test-Username' });
        this.passwordInput = screen.getByRole('textfield', { name: 'test-Password' });
        this.loginButton = screen.getByLabel('test-LOGIN', { exact: true });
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

    async enterCredentials(username: string, password: string) {
        await this.typeUsername(username);
        await this.typePassword(password);
    }

    async tapLoginButton() {
        await this.loginButton.tap();
    }

    async login() {
        await this.standardUserCredentials.tap();
        await this.tapLoginButton();
    }
}
