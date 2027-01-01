import { Platform } from 'react-native';

import { showAlert } from '@/i18n/alert';
import { removeEntry } from '@/services/journal';
import { Button } from './Button';

/** Deletes one journal entry, after asking. */
export function DeleteEntry({ id, onDeleted }: { id: string; onDeleted?: () => void }) {
  const remove = async () => {
    await removeEntry(id);
    onDeleted?.();
  };
  const ask = () => {
    if (Platform.OS === 'web') return remove();
    showAlert('Delete this entry?', 'This cannot be undone.', [
      { text: 'Keep it', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: remove },
    ]);
  };
  return <Button label="Delete" icon="trash" kind="ghost" onPress={ask} />;
}
