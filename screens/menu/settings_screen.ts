import type { Locator, Screen } from 'mobilewright';

export class SettingsScreen {
    readonly screen: Screen;
    readonly logoutOption: Locator;

    constructor(screen: Screen) {
        this.screen = screen;
        this.logoutOption = screen.getByRole('text', { name: 'LOGOUT' });
    }

    async tapLogoutOption() {
        await this.logoutOption.tap();
    }
}