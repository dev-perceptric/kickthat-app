import { Platform } from 'react-native';
import { showAlert } from '@/i18n/alert';

/** Asks before something that can't be undone. Alert has no buttons on web, which is only used for previews. */
export const confirm = (title: string, text: string, yes: string, onYes: () => void): void => {
  if (Platform.OS === 'web') return onYes();
  showAlert(title, text, [
    { text: 'Cancel', style: 'cancel' },
    { text: yes, style: 'destructive', onPress: onYes },
  ]);
};
