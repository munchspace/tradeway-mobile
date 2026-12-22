import { Image } from 'expo-image';
import { router } from 'expo-router';
import { View } from 'react-native';

import { Button, Chip, Screen, T } from '@/components/ui';

export default function Welcome() {
  return (
    <Screen scroll={false} footer={<>
      <Button label="Create account" onPress={() => router.push({ pathname: '/sign-in', params: { mode: 'signup' } })} />
      <Button label="Sign in" variant="secondary" onPress={() => router.push('/sign-in')} />
    </>}>
      <Image source={require('@/assets/brand/tradeway-logo-light.png')} style={{ width: 170, height: 43 }} contentFit="contain" accessibilityLabel="Tradeway" />
      <View style={{ flex: 1 }} />
      <T style={{ fontFamily: 'InstrumentSans_600SemiBold', fontSize: 38, lineHeight: 44 }}>Pay suppliers across Africa and Asia. Settled today.</T>
      <T v="body" style={{ color: '#5E5A52', fontSize: 16 }}>
        Hold USD, GBP and EUR. Pay out in local currency or USD, with T+0 settlement, receipts and SWIFT telex for every wire.
      </T>
      <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
        {['USD', 'GBP', 'EUR', 'Stablecoin'].map(c => <Chip key={c} label={c} />)}
      </View>
    </Screen>
  );
}
