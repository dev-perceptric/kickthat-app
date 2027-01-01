import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useState } from 'react';
import { ActionSheetIOS, Platform, Pressable, StyleSheet, View } from 'react-native';

import { tr } from '@/i18n';
import { Button } from '@/components/Button';
import { Card, Label } from '@/components/Card';
import { Row, Toggle } from '@/components/Controls';
import { Icon } from '@/components/Icon';
import { Input } from '@/components/Input';
import { Screen } from '@/components/Screen';
import { T } from '@/components/T';
import { MAX_POST, POST_KINDS, type PostKind } from '@/data/people';
import { confirm } from '@/lib/confirm';
import { mentionsCrisis } from '@/lib/crisis';
import { ago } from '@/lib/peopleText';
import { useAction } from '@/lib/useAction';
import { useLive } from '@/lib/useLive';
import { useNow } from '@/lib/useNow';
import { useProgress } from '@/lib/useProgress';
import { errorText } from '@/services/online';
import { addPost, blockPerson, cheer, deletePost, loadFeed, refreshPeople, reportPost, usePeople, type Post } from '@/services/people';
import { colors, radius, size, space } from '@/theme';

const KINDS = Object.keys(POST_KINDS) as PostKind[];

export default function GroupScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { people } = usePeople();
  const [posts, setPosts] = useState<Post[] | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const group = people?.groups.find((item) => item.id === id);

  const load = useCallback(async () => {
    try {
      setPosts(await loadFeed(id));
      setLoadError(null);
    } catch (error) {
      setLoadError(errorText(error));
    }
  }, [id]);
  const loadAll = useCallback(() => {
    load();
    refreshPeople();
  }, [load]);
  useLive(loadAll);

  if (people && !group) {
    return (
      <Screen>
        <T color={colors.muted}>{"You're not in this group any more."}</T>
      </Screen>
    );
  }

  return (
    <Screen>
      <T variant="title">{group?.name ?? 'Group'}</T>
      {group ? (
        <Button
          label={group.members.length === 1 ? 'Invite people' : `${group.members.length} people`}
          icon="people"
          kind="secondary"
          onPress={() => router.push({ pathname: '/people/group/about/[id]', params: { id } })}
        />
      ) : null}
      <Composer group={id} onSent={load} />
      {loadError ? <T color={colors.streakInk}>{loadError}</T> : null}
      {posts === null && !loadError ? <T color={colors.muted}>Loading...</T> : null}
      {posts?.length === 0 ? <T color={colors.muted}>{"It's quiet here. Say hello, or share how today is going."}</T> : null}
      {posts?.map((post) => <PostCard key={post.id} post={post} runs={group?.owner ?? false} onChange={load} />)}
    </Screen>
  );
}

function Composer({ group, onSent }: { group: string; onSent: () => Promise<void> }) {
  const { focus } = useProgress();
  const [kind, setKind] = useState<PostKind>('win');
  const [body, setBody] = useState('');
  const [withDays, setWithDays] = useState(false);
  const [heavy, setHeavy] = useState(false);
  const { busy, error, run } = useAction();

  const send = () =>
    run(async () => {
      await addPost(group, kind, body, withDays && focus ? focus.current : null);
      setHeavy(mentionsCrisis(body));
      setBody('');
      await onSent();
    });

  return (
    <>
      <Card>
        <View style={styles.chips}>
          {KINDS.map((item) => (
            <Pressable
              key={item}
              accessibilityRole="radio"
              accessibilityState={{ checked: kind === item }}
              onPress={() => setKind(item)}
              style={[styles.chip, kind === item && styles.chipOn]}>
              <T variant="small" color={kind === item ? colors.greenInk : colors.ink}>
                {POST_KINDS[item].label}
              </T>
            </Pressable>
          ))}
        </View>
        <Input room="tall" value={body} onChangeText={setBody} maxLength={MAX_POST} placeholder={POST_KINDS[kind].hint} accessibilityLabel="Your message" />
        {focus ? (
          <Row label={`Add my ${focus.current} ${focus.current === 1 ? 'day' : 'days'}`}>
            <Toggle label="Add my day count" on={withDays} onChange={setWithDays} />
          </Row>
        ) : null}
        {error ? <T color={colors.streakInk}>{error}</T> : null}
        <Button label={busy ? 'Sending' : 'Share with the group'} disabled={busy || !body.trim()} onPress={send} />
      </Card>
      {heavy ? (
        <Card tint="blue">
          <T>{"That sounded really heavy, and we're glad you said it. Your group may not see it right away, so please talk to someone now if you're thinking about hurting yourself."}</T>
          <Button label="Talk to someone" icon="call" onPress={() => router.push('/crisis')} />
        </Card>
      ) : null}
    </>
  );
}

function PostCard({ post, runs, onChange }: { post: Post; runs: boolean; onChange: () => Promise<void> }) {
  const now = useNow();
  const { error, run } = useAction();
  const [open, setOpen] = useState(false);
  const heavy = mentionsCrisis(post.body);
  const change = (work: () => Promise<unknown>) =>
    run(async () => {
      await work();
      await onChange();
    });

  const choices: { label: string; act: () => void }[] = [
    ...(post.mine
      ? []
      : [
          {
            label: 'Report message',
            act: () => confirm('Report this message?', "You won't see it again, and we'll review it within a day.", 'Report', () => change(() => reportPost(post.id))),
          },
          {
            label: `Block ${post.name}`,
            act: () =>
              confirm(`Block ${post.name}?`, "You won't see each other's messages. They won't be told.", 'Block', () => change(() => blockPerson(post.author, true))),
          },
        ]),
    ...(post.mine || runs ? [{ label: 'Delete message', act: () => confirm('Delete this message?', 'It will be gone for everyone.', 'Delete', () => change(() => deletePost(post.id))) }] : []),
  ];

  const more = () => {
    if (Platform.OS !== 'ios') return setOpen(!open);
    ActionSheetIOS.showActionSheetWithOptions(
      { options: [...choices.map((choice) => choice.label), 'Cancel'], cancelButtonIndex: choices.length },
      (index) => choices[index]?.act(),
    );
  };

  return (
    <Card tint={post.kind === 'win' && !heavy ? 'green' : 'white'}>
      <View style={styles.row}>
        <View style={styles.flex}>
          <T variant="option" raw>{post.mine ? tr('You') : post.name}</T>
          <T variant="tiny" color={colors.muted}>
            {[post.days === null ? null : `Day ${post.days}`, ago(post.at, now)].filter(Boolean).join(' · ')}
          </T>
        </View>
        <Pressable accessibilityRole="button" accessibilityLabel={tr(post.mine ? 'More for your message' : `More for the message from ${post.name}`)} hitSlop={space.md} onPress={more}>
          <Icon name="more" color={colors.muted} />
        </Pressable>
      </View>
      {post.kind === 'hard' ? <Label color={colors.streakInk}>Having a hard time</Label> : null}
      <T raw>{post.body}</T>
      <View style={styles.row}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={tr(post.cheered ? 'Take back your heart' : 'Send a heart')}
          accessibilityState={{ selected: post.cheered }}
          hitSlop={space.sm}
          onPress={() => change(() => cheer(post.id, !post.cheered))}
          style={styles.cheer}>
          <Icon name="heart" size={size.iconSmall} color={post.cheered ? colors.green : colors.faint} />
          <T variant="small" color={post.cheered ? colors.greenInk : colors.muted}>
            {post.cheers > 0 ? String(post.cheers) : 'Send a heart'}
          </T>
        </Pressable>
      </View>
      {!post.mine && heavy ? <Button label="Help someone in crisis" kind="secondary" icon="call" onPress={() => router.push('/crisis')} /> : null}
      {open ? choices.map((choice) => <Button key={choice.label} label={choice.label} kind="ghost" onPress={choice.act} />) : null}
      {error ? <T color={colors.streakInk}>{error}</T> : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  chip: { paddingHorizontal: space.md, height: size.chip, borderRadius: radius.pill, borderWidth: size.border, borderColor: colors.line, justifyContent: 'center' },
  chipOn: { borderColor: colors.greenLight, backgroundColor: colors.greenSoft },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  flex: { flex: 1 },
  cheer: { flexDirection: 'row', alignItems: 'center', gap: space.xs, minHeight: size.chip },
});
