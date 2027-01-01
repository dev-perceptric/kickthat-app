import { setAudioModeAsync, useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';

import { tr } from '@/i18n';
import { Button } from '@/components/Button';
import { ProgressBar } from '@/components/Controls';
import { Icon } from '@/components/Icon';
import { Screen } from '@/components/Screen';
import { T } from '@/components/T';
import { lineAt, SESSIONS, type Session } from '@/data/sessions';
import { useApp } from '@/store/app';
import { colors, size, space } from '@/theme';

const BACK_SECONDS = 15;
const SECONDS_PER_MINUTE = 60;
const TWO_DIGITS = 2;
/** Room for the longest line, so the buttons don't jump. */
const WORDS_HEIGHT = 200;

const clock = (seconds: number): string =>
  `${Math.floor(seconds / SECONDS_PER_MINUTE)}:${String(Math.floor(seconds % SECONDS_PER_MINUTE)).padStart(TWO_DIGITS, '0')}`;

export default function ListenScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const plus = useApp((s) => s.plus);
  const session = SESSIONS.find((item) => item.id === id);
  if (!session) return <Redirect href="/listen" />;
  if (session.plus && !plus) return <Redirect href="/paywall" />;
  return <Player session={session} />;
}

/** Starts by itself, and keeps going with the screen locked. */
function Player({ session }: { session: Session }) {
  const player = useAudioPlayer(session.file);
  const { playing, currentTime, duration, didJustFinish } = useAudioPlayerStatus(player);

  useEffect(() => {
    const start = async () => {
      // Plays with the phone on silent too, because someone chose to listen.
      await setAudioModeAsync({ playsInSilentMode: true, shouldPlayInBackground: true, interruptionMode: 'doNotMix' }).catch(() => undefined);
      player.setActiveForLockScreen(true, { title: tr(session.title), artist: 'KickThat' });
      player.play();
    };
    start().catch((error: unknown) => console.warn('Sound did not start', error));
  }, [player, session.title]);

  useEffect(() => {
    if (didJustFinish) player.seekTo(0).then(() => player.pause()).catch(() => undefined);
  }, [didJustFinish, player]);

  return (
    <Screen
      footer={
        <>
          <Button label={playing ? 'Pause' : 'Play'} onPress={() => (playing ? player.pause() : player.play())} />
          <Button label={`Back ${BACK_SECONDS} seconds`} kind="ghost" onPress={() => player.seekTo(Math.max(0, currentTime - BACK_SECONDS))} />
        </>
      }>
      <View style={styles.top}>
        <Icon name={session.icon} color={colors.green} size={size.petSmall} />
        <T variant="title" center>
          {session.title}
        </T>
      </View>
      <View style={styles.words}>
        <T variant="heading" center color={colors.greenInk}>
          {lineAt(session.id, currentTime)}
        </T>
      </View>
      <ProgressBar share={duration > 0 ? currentTime / duration : 0} />
      <T variant="small" color={colors.muted} center>
        {`${clock(currentTime)} of ${clock(duration)}`}
      </T>
      {session.id === 'after' ? <Button label="Talk to someone" icon="call" kind="secondary" onPress={() => router.push('/crisis')} /> : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  top: { alignItems: 'center', gap: space.md },
  words: { minHeight: WORDS_HEIGHT, justifyContent: 'center' },
});
