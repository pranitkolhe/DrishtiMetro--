import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

export default function RootLayout() {
  return (
    <>
      <StatusBar style="light" />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="scan" />
        <Stack.Screen name="ask" />
        <Stack.Screen name="navigate" />
        <Stack.Screen name="journey" />
        <Stack.Screen name="settings" />
      </Stack>
    </>
  );
}
