import { router } from 'expo-router';
import { useRef, useState, type ComponentRef } from 'react';
import { KeyboardAvoidingView, Linking, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/Button';
import { Card, Label } from '@/components/Card';
import { Input } from '@/components/Input';
import { Option } from '@/components/Option';
import { Screen } from '@/components/Screen';
import { T } from '@/components/T';
import { FREE_PER_DAY, STARTERS, STEP_BUTTONS } from '@/data/coach';
import { crisisLinesFor, EMERGENCY_SIGNS } from '@/data/support';
import { useLanguage } from '@/i18n';
import { confirm } from '@/lib/confirm';
import { isUnder18 } from '@/lib/onboarding';
import { needsDoctor } from '@/lib/safety';
import { useAction } from '@/lib/useAction';
import { useProgress } from '@/lib/useProgress';
import { askCoach, clearChat, coachReady, reportReply, useChat, type Line } from '@/services/coach';
import { openLink } from '@/services/purchases';
import { actions, useApp } from '@/store/app';
import { colors, radius, size, space } from '@/theme';
import { MAX_MESSAGE } from '../../server/supabase/functions/coach/rules';

const BUBBLE_WIDTH = '88%';
const PRIVACY_URL = 'https://www.anthropic.com/legal/privacy';

/** An AI coach, for adults who turn it on. */
export default function CoachScreen() {
  const on = useApp((s) => s.coach.on);
  const age = useApp((s) => s.age);
  if (isUnder18(age)) return <Closed text="The AI coach is for people 18 and over. A parent, a school counselor or a doctor can help, and so can the Urge button." />;
  if (!coachReady) return <Closed text="The coach is resting for now. Everything else in KickThat still works." />;
  return on ? <Chat /> : <Agree />;
}

function Closed({ text }: { text: string }) {
  return (
    <Screen>
      <T variant="title">AI coach</T>
      <T>{text}</T>
    </Screen>
  );
}

/** Says what is sent, and to whom, before anything leaves the phone. */
function Agree() {
  return (
    <Screen footer={<Button label="Agree and turn on" onPress={() => actions.setCoach(true)} />}>
      <T variant="title">Meet your AI coach</T>
      <T>It can talk you through an urge, help you plan a hard evening, or look back at a slip with you.</T>
      <Card>
        <Label>What it is</Label>
        <T>{"It's an AI called Claude, made by a company named Anthropic. It isn't a person, a doctor or a therapist, and it can get things wrong."}</T>
      </Card>
      <Card>
        <Label>What gets sent</Label>
        <T>{"Your messages, the habit you're working on, your goal, your day count, your language, and whether a doctor should come first. They go through our server to Anthropic."}</T>
        <T>{"We don't keep your messages. Anthropic usually keeps them for up to 30 days to watch for misuse, and sometimes longer when a message is flagged."}</T>
        <T>{"Your name, journal, logs and quiz answers aren't sent. Please leave out names and other private details."}</T>
        <Button label="Anthropic's privacy policy" kind="ghost" onPress={() => openLink(PRIVACY_URL)} />
      </Card>
      <Card tint="blue">
        <T>In danger, or thinking about hurting yourself? Please talk to a person. The numbers are one tap away.</T>
        <Button label="Talk to someone" icon="call" kind="secondary" onPress={() => router.push('/crisis')} />
      </Card>
    </Screen>
  );
}

function Chat() {
  const lines = useChat();
  const plus = useApp((s) => s.plus);
  const answers = useApp((s) => s.answers);
  const doctorOk = useApp((s) => s.doctorOk);
  const used = useApp((s) => s.coach);
  const { focus, habits, today } = useProgress();
  const { busy, error, run } = useAction();
  const [text, setText] = useState('');
  const insets = useSafeAreaInsets();
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);

  const left = used.day === today ? FREE_PER_DAY - used.asked : FREE_PER_DAY;
  const closed = !plus && left <= 0;
  const doctorFirst = habits.some((habit) => needsDoctor(habit.id, { answers, doctorOk }));

  const send = async (words: string) => {
    if (await run(() => askCoach(words.trim(), focus, doctorFirst, !closed))) setText('');
  };

  const turnOff = () =>
    confirm('Turn off the coach?', 'This chat will be gone, and nothing more is sent. You can turn it on again any time.', 'Turn off', () => {
      clearChat();
      actions.setCoach(false);
    });

  return (
    <KeyboardAvoidingView style={styles.page} behavior={Platform.OS === 'ios' ? 'padding' : undefined} keyboardVerticalOffset={insets.top + size.input}>
      <ScrollView ref={scroll} contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled" onContentSizeChange={() => scroll.current?.scrollToEnd({ animated: true })}>
        <T variant="small" color={colors.muted} center>
          This is an AI, and it can be wrong. For health questions, please ask a doctor.
        </T>
        {lines.length === 0 ? (
          <>
            <T variant="title">{"What's going on?"}</T>
            {STARTERS.map((starter) => (
              <Option key={starter} label={starter} picked={false} onPress={() => !busy && !closed && setText(starter)} />
            ))}
          </>
        ) : null}
        {lines.map((line) => (
          <Bubble key={line.id} line={line} />
        ))}
        {busy ? <T color={colors.muted}>Thinking...</T> : null}
        <View style={styles.row}>
          <Button label="Talk to a person" kind="ghost" onPress={() => router.push('/crisis')} />
          {lines.length > 0 ? <Button label="Clear chat" kind="ghost" onPress={clearChat} /> : null}
          <Button label="Turn off" kind="ghost" onPress={turnOff} />
        </View>
      </ScrollView>
      <View style={[styles.composer, { paddingBottom: insets.bottom + space.md }]}>
        {error ? <T color={colors.streakInk}>{error}</T> : null}
        {plus ? null : <T variant="small" color={colors.muted}>{closed ? "That's all the free messages for today. They're back tomorrow." : `${left} free messages left today`}</T>}
        {/* The box stays open at the limit, because the app can still answer an emergency by itself. */}
        <Input value={text} onChangeText={setText} maxLength={MAX_MESSAGE} placeholder="Write a message" accessibilityLabel="Your message" room="line" />
        <Button label={busy ? 'Sending' : 'Send'} disabled={busy || !text.trim()} onPress={() => send(text)} />
      </View>
    </KeyboardAvoidingView>
  );
}

function Bubble({ line }: { line: Line }) {
  const { error, run } = useAction();
  if (line.from === 'me')
    return (
      <View style={[styles.bubble, styles.mine]}>
        <T color={colors.greenInk} raw>
          {line.text}
        </T>
      </View>
    );
  const step = line.step === 'none' ? null : STEP_BUTTONS[line.step];
  const report = () => confirm('Report this reply?', "We'll see this one reply and nothing you wrote. It helps us make the coach safer.", 'Report', () => run(() => reportReply(line)));
  return (
    <View style={styles.reply}>
      <View style={[styles.bubble, styles.theirs]}>
        <T raw>{line.text}</T>
      </View>
      {line.concern === 'none' ? null : <HelpNow medical={line.concern === 'medical'} />}
      {step ? <Button label={step.label} kind="secondary" onPress={() => router.push(step.href)} /> : null}
      {line.fromApp ? null : line.reported ? (
        <T variant="small" color={colors.muted}>Thank you. We got it.</T>
      ) : (
        <Button label="Report this reply" kind="ghost" onPress={report} />
      )}
      {error ? <T color={colors.streakInk}>{error}</T> : null}
    </View>
  );
}

/** Real numbers, straight from the app. */
function HelpNow({ medical }: { medical: boolean }) {
  const vietnamese = useLanguage() === 'vi';
  const [first] = crisisLinesFor(vietnamese ? 'Vietnam' : 'United States');
  return (
    <Card tint="streak">
      {medical ? <T variant="small">{EMERGENCY_SIGNS}</T> : null}
      {medical || !first ? null : <Button label={`Call ${first.number}`} icon="call" onPress={() => Linking.openURL(`tel:${first.number}`)} />}
      <Button label="See all numbers" kind="secondary" onPress={() => router.push('/crisis')} />
    </Card>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.white },
  body: { padding: space.xl, gap: space.lg, width: '100%', maxWidth: size.maxWidth, alignSelf: 'center' },
  row: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: space.sm },
  composer: { paddingHorizontal: space.xl, paddingTop: space.md, gap: space.sm, width: '100%', maxWidth: size.maxWidth, alignSelf: 'center', borderTopWidth: size.border, borderColor: colors.line },
  reply: { gap: space.sm, alignItems: 'flex-start' },
  bubble: { maxWidth: BUBBLE_WIDTH, padding: space.lg, borderRadius: radius.md },
  mine: { alignSelf: 'flex-end', backgroundColor: colors.greenSoft },
  theirs: { backgroundColor: colors.snow },
});
