import type { Locator, Screen } from 'mobilewright';

export class SettingsScreen {
    readonly logoutOption: Locator;

    constructor(screen: Screen) {
        this.logoutOption = screen.getByLabel('test-LOGOUT', { exact: true });
    }

    async tapLogoutOption() {
        await this.logoutOption.tap();
    }
}
