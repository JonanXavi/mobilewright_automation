import { type Screen } from '@mobilewright/core';

export async function hideKeyboard(screen: Screen){
    if (await screen.keyboard.isVisible()) {
        await screen.keyboard.hide();
    }
}