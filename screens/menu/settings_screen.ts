import { type Locator, type Screen } from '@mobilewright/core';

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