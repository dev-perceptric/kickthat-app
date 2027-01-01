import { Alert, type AlertButton } from 'react-native';

import { tr } from './index';

/** React Native's alert, in the chosen language. */
export const showAlert = (title: string, message?: string, buttons?: AlertButton[]): void =>
  Alert.alert(tr(title), message && tr(message), buttons?.map((button) => ({ ...button, text: button.text && tr(button.text) })));
