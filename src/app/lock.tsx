import { Image } from 'expo-image';
import { useEffect } from 'react';
import { View } from 'react-native';

import { Button, Screen, T } from '@/components/ui';
import { useAuth } from '@/lib/auth';

export default function Lock() {
  const { unlock, signOut } = useAuth();
  useEffect(() => { void unlock(); }, [unlock]);
  return (
    <Screen scroll={false} footer={<>
      <Button label="Unlock" icon="unlock" onPress={() => void unlock()} />
      <Button label="Sign out" variant="secondary" onPress={() => void signOut()} />
    </>}>
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16 }}>
        <Image source={require('@/assets/brand/tradeway-mark-light.png')} style={{ width: 96, height: 96 }} contentFit="contain" />
        <T v="h2">Tradeway is locked</T>
        <T v="label">Use Face ID or your passcode to continue.</T>
      </View>
    </Screen>
  );
}
