import { NativeTabs } from 'expo-router/native-tabs';
import { StyleSheet, View } from 'react-native';

import { tr } from '@/i18n';
import { UrgeButton } from '@/components/UrgeButton';
import { colors, fonts } from '@/theme';

export default function TabsLayout() {
  return (
    <View style={styles.fill}>
      <NativeTabs
        tintColor={colors.green}
        iconColor={{ default: colors.faint, selected: colors.green }}
        labelStyle={{ default: { fontFamily: fonts.heading, color: colors.faint }, selected: { fontFamily: fonts.heading, color: colors.greenInk } }}
        backgroundColor={colors.white}
        minimizeBehavior="never">
        <NativeTabs.Trigger name="index">
          <NativeTabs.Trigger.Label>{tr('Today')}</NativeTabs.Trigger.Label>
          <NativeTabs.Trigger.Icon sf={{ default: 'sun.max', selected: 'sun.max.fill' }} md="light_mode" />
        </NativeTabs.Trigger>
        <NativeTabs.Trigger name="block">
          <NativeTabs.Trigger.Label>{tr('Block')}</NativeTabs.Trigger.Label>
          <NativeTabs.Trigger.Icon sf={{ default: 'hand.raised', selected: 'hand.raised.fill' }} md="front_hand" />
        </NativeTabs.Trigger>
        <NativeTabs.Trigger name="progress">
          <NativeTabs.Trigger.Label>{tr('Progress')}</NativeTabs.Trigger.Label>
          <NativeTabs.Trigger.Icon sf={{ default: 'chart.bar', selected: 'chart.bar.fill' }} md="bar_chart" />
        </NativeTabs.Trigger>
        <NativeTabs.Trigger name="me">
          <NativeTabs.Trigger.Label>{tr('Me')}</NativeTabs.Trigger.Label>
          <NativeTabs.Trigger.Icon sf={{ default: 'person.crop.circle', selected: 'person.crop.circle.fill' }} md="account_circle" />
        </NativeTabs.Trigger>
      </NativeTabs>
      <UrgeButton />
    </View>
  );
}

const styles = StyleSheet.create({ fill: { flex: 1 } });
