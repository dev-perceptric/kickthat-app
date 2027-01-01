import { Linking, StyleSheet, View } from 'react-native';

import { Button } from '@/components/Button';
import { Card, Label } from '@/components/Card';
import { Screen } from '@/components/Screen';
import { T } from '@/components/T';
import { crisisLinesFor, FIND_A_HELPLINE } from '@/data/support';
import { useLanguage } from '@/i18n';
import { openLink } from '@/services/purchases';
import { colors, space } from '@/theme';

export default function Crisis() {
  const lines = crisisLinesFor(useLanguage() === 'vi' ? 'Vietnam' : 'United States');
  return (
    <Screen>
      <T variant="title">Talk to someone now</T>
      <T color={colors.muted}>If you are in danger, call your local emergency number.</T>
      {lines.map((line) => (
        <Card key={`${line.country}-${line.name}`}>
          <Label>{line.country}</Label>
          <T variant="heading">{line.name}</T>
          <View style={styles.row}>
            <Button label="Call" icon="call" onPress={() => Linking.openURL(`tel:${line.number}`)} style={styles.flex} />
            {line.text ? <Button label="Text" kind="secondary" onPress={() => Linking.openURL(`sms:${line.text}`)} style={styles.flex} /> : null}
          </View>
        </Card>
      ))}
      <Button label="Find a line in your country" kind="ghost" onPress={() => openLink(FIND_A_HELPLINE)} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: space.md },
  flex: { flex: 1 },
});
