import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import Animated, { ZoomIn } from 'react-native-reanimated';

import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Pet } from '@/components/Pet';
import { Screen } from '@/components/Screen';
import { T } from '@/components/T';
import { MILESTONES } from '@/lib/progress';
import { useProgress } from '@/lib/useProgress';
import { colors, motion, space } from '@/theme';

/** After Kick it: the day is closed. Milestone days get a bigger message. */
export default function Celebrate() {
  const { focus, pet, wins } = useProgress();
  const days = focus?.current ?? 0;
  const milestone = (MILESTONES as readonly number[]).includes(days);

  return (
    <Screen scroll={false} background={colors.greenSoft} footer={
        <>
          <Button label="Continue" onPress={() => router.back()} />
          {milestone ? <Button label="Share it" icon="share" kind="ghost" onPress={() => router.replace({ pathname: '/share', params: { big: String(days), line: days === 1 ? 'day' : 'days' } })} /> : null}
        </>
      }>
      <View style={styles.center}>
        <Animated.View entering={ZoomIn.springify().damping(motion.pop.damping)}>
          <Pet level={pet.level} />
        </Animated.View>
        <T variant="hero" color={colors.greenInk}>
          {days}
        </T>
        <T variant="heading" color={colors.greenInk}>
          {focus?.dayWord ?? 'days free'}
        </T>
        <T center>{milestone ? `${days} ${days === 1 ? 'day' : 'days'}. That's a milestone. Be proud.` : "Day done. You showed up, and that's what counts."}</T>
        <View style={styles.row}>
          <Card style={styles.flex}>
            <T variant="big" color={colors.streakInk}>
              {focus?.best ?? 0}
            </T>
            <T variant="small" color={colors.muted}>
              best streak
            </T>
          </Card>
          <Card style={styles.flex}>
            <T variant="big" color={colors.blueInk}>
              {wins}
            </T>
            <T variant="small" color={colors.muted}>
              urges beaten
            </T>
          </Card>
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: space.md },
  row: { flexDirection: 'row', gap: space.md, alignSelf: 'stretch', marginTop: space.lg },
  flex: { flex: 1, alignItems: 'center' },
});
