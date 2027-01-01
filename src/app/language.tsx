import { Option } from '@/components/Option';
import { Screen } from '@/components/Screen';
import { T } from '@/components/T';
import type { LanguageChoice } from '@/i18n/language';
import { syncReminders } from '@/services/notifications';
import { actions, useApp } from '@/store/app';

const CHOICES: { id: LanguageChoice; label: string }[] = [
  { id: 'auto', label: 'Same as my phone' },
  { id: 'en', label: 'English' },
  { id: 'vi', label: 'Tiếng Việt' },
];

export default function LanguageScreen() {
  const language = useApp((s) => s.language);
  const pick = (id: LanguageChoice) => {
    actions.setLanguage(id);
    // Reminders that are already scheduled keep their old words until they're made again.
    syncReminders();
  };
  return (
    <Screen>
      <T variant="title">Language</T>
      {CHOICES.map(({ id, label }) => (
        <Option key={id} label={label} picked={language === id} onPress={() => pick(id)} />
      ))}
    </Screen>
  );
}
