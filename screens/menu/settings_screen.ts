import type { Locator, Screen } from 'mobilewright';

export class SettingsScreen {
    readonly logoutOption: Locator;

    constructor(screen: Screen) {
        this.logoutOption = screen.getByRole('text', { name: 'LOGOUT' });
    }

    async tapLogoutOption() {
        await this.logoutOption.tap();
    }
}
