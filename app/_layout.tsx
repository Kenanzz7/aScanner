import '../constants/i18n'; // Tərcümə mühərrikini işə salır
import React, { useEffect } from 'react';
import { Stack } from 'expo-router';
// YENİ: Şriftlər və Splash Screen (Açılış ekranı)
import { useFonts, Poppins_400Regular, Poppins_500Medium, Poppins_600SemiBold, Poppins_700Bold } from '@expo-google-fonts/poppins';
import * as SplashScreen from 'expo-splash-screen';
// YENİ: Müasir bildiriş sistemi
import Toast from 'react-native-toast-message';

// Şriftlər tam yüklənənə qədər ağ ekran verməmək üçün açılış ekranını dondururuq
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  // 1. Google Fontlarını tətbiqə yükləyirik
  const [fontsLoaded] = useFonts({
    Poppins_Regular: Poppins_400Regular,
    Poppins_Medium: Poppins_500Medium,
    Poppins_SemiBold: Poppins_600SemiBold,
    Poppins_Bold: Poppins_700Bold,
  });

  // 2. Şriftlər yüklənən kimi dondurulmuş açılış ekranını gizlədirik
  useEffect(() => {
    if (fontsLoaded) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded]);

  if (!fontsLoaded) {
    return null; // Yüklənməyibsə, heç nə render etmə
  }

  return (
    <>
      {/* 3. Tətbiqin Bütün Səhifələrini İdarə edən Ana Naviqator */}
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="paywall" options={{ presentation: 'modal' }} />
      </Stack>
      
      {/* 4. Qlobal Toast Bildiriş Sistemi (Hər yerdən çağırıla biləcək) */}
      <Toast />
    </>
  );
}