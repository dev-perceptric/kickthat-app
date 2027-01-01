import { useLocalSearchParams } from 'expo-router';
import * as Sharing from 'expo-sharing';
import { useRef, useState, type ComponentRef } from 'react';
import { StyleSheet, View } from 'react-native';
import { captureRef } from 'react-native-view-shot';

import { tr } from '@/i18n';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Row, Toggle } from '@/components/Controls';
import { Option } from '@/components/Option';
import { Screen } from '@/components/Screen';
import { ShareCard, type CardShape } from '@/components/ShareCard';
import { T } from '@/components/T';
import { useProgress } from '@/lib/useProgress';
import { colors, radius, size, space } from '@/theme';

const WIDTH = 1080;
const STORY_HEIGHT = 1920;

/** Makes a picture and opens the phone's share sheet. Nothing is uploaded by us. */
export default function Share() {
  const { big = '', line = '' } = useLocalSearchParams<{ big?: string; line?: string }>();
  const { focus, pet } = useProgress();
  const [shape, setShape] = useState<CardShape>('story');
  const [named, setNamed] = useState(false);
  const [failed, setFailed] = useState(false);
  const card = useRef<ComponentRef<typeof View>>(null);

  const share = async () => {
    setFailed(false);
    try {
      const uri = await captureRef(card, { format: 'png', width: WIDTH, height: shape === 'story' ? STORY_HEIGHT : WIDTH });
      await Sharing.shareAsync(uri, { mimeType: 'image/png', dialogTitle: tr('Share your card') });
    } catch {
      setFailed(true);
    }
  };

  return (
    <Screen footer={<Button label="Share" icon="share" onPress={share} />}>
      <T variant="title">Share your win</T>
      <View style={styles.row}>
        <View style={styles.flex}>
          <Option label="Story" picked={shape === 'story'} onPress={() => setShape('story')} />
        </View>
        <View style={styles.flex}>
          <Option label="Square" picked={shape === 'square'} onPress={() => setShape('square')} />
        </View>
      </View>
      <View style={styles.preview}>
        <ShareCard ref={card} shape={shape} big={big} line={line} habit={named ? focus?.label : undefined} level={pet.level} />
      </View>
      {focus ? (
        <Card>
          <Row label="Show my habit's name">
            <Toggle label="Show my habit's name" on={named} onChange={setNamed} />
          </Row>
          <T variant="small" color={colors.muted}>
            {named ? `People will see "${focus.label}". The picture above is exactly what you'll share.` : "Your habit isn't named. The picture above is exactly what you'll share."}
          </T>
        </Card>
      ) : null}
      {failed ? <T color={colors.streakInk}>{"That didn't work. Please try again."}</T> : null}
    </Screen>
  );
}

const PREVIEW = '70%';

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: space.md },
  flex: { flex: 1 },
  preview: { width: PREVIEW, alignSelf: 'center', borderRadius: radius.lg, borderWidth: size.border, borderColor: colors.line, overflow: 'hidden' },
});
