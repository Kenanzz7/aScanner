import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useColorScheme } from 'react-native';
import { COLORS } from '../../constants/theme';
import { useTranslation } from 'react-i18next';

export default function TabLayout() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const { t } = useTranslation();

  return (
    <Tabs 
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: isDark ? COLORS.dark.card : COLORS.light.card,
          borderTopColor: isDark ? COLORS.dark.border : COLORS.light.border,
        },
        tabBarActiveTintColor: COLORS.primary,
        tabBarInactiveTintColor: isDark ? COLORS.dark.subText : COLORS.light.subText,
      }}
    >
      <Tabs.Screen 
        name="dashboard" 
        options={{ 
          title: t('dashboard'), 
          tabBarIcon: ({ color }) => <Ionicons name="home" size={24} color={color} /> 
        }} 
      />
      <Tabs.Screen 
        name="scanner" 
        options={{ 
          title: t('scannerTitle'), 
          tabBarIcon: ({ color }) => <Ionicons name="scan" size={24} color={color} /> 
        }} 
      />
      <Tabs.Screen 
        name="my-notes" 
        options={{ 
          title: t('notesTitle'), 
          tabBarIcon: ({ color }) => <Ionicons name="document-text" size={24} color={color} /> 
        }} 
      />
    </Tabs>
  );
}