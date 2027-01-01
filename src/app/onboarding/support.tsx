import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/Button';
import { Label } from '@/components/Card';
import { Input } from '@/components/Input';
import { Option } from '@/components/Option';
import { Screen } from '@/components/Screen';
import { T } from '@/components/T';
import { AGE_RANGES } from '@/data/habits';
import { MAX_NAME } from '@/data/people';
import { actions, useApp } from '@/store/app';
import { colors, space } from '@/theme';

/** A short way in for someone who was invited with a code. */
export default function Support() {
  const [name, setName] = useState(useApp((s) => s.name));
  const [age, setAge] = useState(useApp((s) => s.age));
  return (
    <Screen
      footer={
        <>
          <Button label="Continue" disabled={!name.trim() || !age} onPress={() => actions.startSupporting(name.trim(), age)} />
          <Button label="Back" kind="ghost" onPress={() => router.back()} />
        </>
      }>
      <T variant="title">{"It's kind of you to be here"}</T>
      <T color={colors.muted}>{"Tell us your name, then enter the code you were sent. You don't need a goal of your own, and you can start one later."}</T>
      <Input value={name} onChangeText={setName} maxLength={MAX_NAME} placeholder="First name or nickname" accessibilityLabel="Your name" />
      <Label>Your age</Label>
      <View style={styles.list}>
        {AGE_RANGES.map((range) => (
          <Option key={range} label={range} picked={age === range} onPress={() => setAge(range)} />
        ))}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({ list: { gap: space.md } });
