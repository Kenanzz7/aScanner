import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, useColorScheme, ScrollView, Platform, ActivityIndicator, Appearance } from 'react-native';
import { useRouter } from 'expo-router';
import { signOut } from 'firebase/auth';
import { collection, query, where, onSnapshot } from 'firebase/firestore'; 
import { auth, db } from '../../firebaseConfig'; 
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SIZES, SHADOWS } from '../../constants/theme';
import Toast from 'react-native-toast-message';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useTranslation } from 'react-i18next';

export default function DashboardScreen() {
  const router = useRouter();
  const { t, i18n } = useTranslation();
  
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const theme = isDark ? COLORS.dark : COLORS.light;

  const [userEmail, setUserEmail] = useState('');
  const [recentNotes, setRecentNotes] = useState<any[]>([]);
  const [loadingNotes, setLoadingNotes] = useState(true);

  useEffect(() => {
    const user = auth.currentUser;
    if (!user) return;
    
    const shortEmail = user.email ? user.email.split('@')[0] : 'İstifadəçi';
    setUserEmail(shortEmail);

    const q = query(collection(db, 'notes'), where('userId', '==', user.uid));
    const unsubscribeNotes = onSnapshot(q, (snapshot) => {
      const notesArray: any[] = [];
      snapshot.forEach((document) => { notesArray.push({ id: document.id, ...document.data() }); });
      notesArray.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      setRecentNotes(notesArray.slice(0, 3));
      setLoadingNotes(false);
    });

    return () => unsubscribeNotes();
  }, []);

  const handleLogout = async () => {
    try {
      await signOut(auth);
      Toast.show({ type: 'info', text1: t('logoutSuccessTitle'), text2: t('logoutSuccessDesc') });
      router.replace('/'); 
    } catch (error: any) {
      Toast.show({ type: 'error', text1: t('error'), text2: error.message });
    }
  };

  const toggleLanguage = async () => {
    const newLang = i18n.language === 'az' ? 'en' : 'az';
    await i18n.changeLanguage(newLang); 
    await AsyncStorage.setItem('appLanguage', newLang); 
  };

  const toggleTheme = () => {
    const newTheme = isDark ? 'light' : 'dark';
    Appearance.setColorScheme(newTheme);
  };

  return (
    <ScrollView contentContainerStyle={[styles.container, { backgroundColor: theme.background }]}>
      
      <View style={styles.headerRow}>
        <View style={styles.headerLeft}>
          <Text style={[styles.greeting, { color: theme.subText }]}>{t('welcome')}</Text>
          <Text style={[styles.title, { color: theme.text }]}>{t('dashboard')}</Text>
        </View>

        <View style={styles.headerRight}>
          <TouchableOpacity style={[styles.iconBox, { backgroundColor: theme.card, borderColor: theme.border }]} onPress={toggleTheme}>
            <Ionicons name={isDark ? "sunny" : "moon"} size={18} color={isDark ? "#FF9F1C" : theme.text} />
          </TouchableOpacity>

          <TouchableOpacity style={[styles.langButton, { backgroundColor: theme.card, borderColor: theme.border }]} onPress={toggleLanguage}>
            <Text style={[styles.langText, { color: theme.text }]}>{i18n.language === 'az' ? '🇦🇿 AZ' : '🇬🇧 EN'}</Text>
          </TouchableOpacity>

          {/* Profil Qutusu (Yalnız Email göstərilir) */}
          <View style={[styles.profileBadge, { backgroundColor: theme.card, borderColor: theme.border }]}>
            <Ionicons name="person-circle" size={16} color={theme.subText} />
            <Text style={[styles.profileEmail, { color: theme.text }]} numberOfLines={1}>{userEmail}</Text>
          </View>
        </View>
      </View>

      <View style={styles.grid}>
        <TouchableOpacity style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }, isDark ? SHADOWS.dark : SHADOWS.light]} onPress={() => router.push('/(tabs)/scanner')} activeOpacity={0.7}>
          <View style={[styles.iconContainer, { backgroundColor: COLORS.primary + '15' }]}>
            <Ionicons name="scan" size={28} color={COLORS.primary} />
          </View>
          <View style={styles.cardTextContainer}>
            <Text style={[styles.cardTitle, { color: theme.text }]}>{t('scannerTitle')}</Text>
            <Text style={[styles.cardSub, { color: theme.subText }]}>{t('scannerSub')}</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={theme.subText} />
        </TouchableOpacity>

        <TouchableOpacity style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }, isDark ? SHADOWS.dark : SHADOWS.light]} onPress={() => router.push('/(tabs)/my-notes')} activeOpacity={0.7}>
          <View style={[styles.iconContainer, { backgroundColor: COLORS.secondary + '15' }]}>
            <Ionicons name="document-text" size={28} color={COLORS.secondary} />
          </View>
          <View style={styles.cardTextContainer}>
            <Text style={[styles.cardTitle, { color: theme.text }]}>{t('notesTitle')}</Text>
            <Text style={[styles.cardSub, { color: theme.subText }]}>{t('notesSub')}</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={theme.subText} />
        </TouchableOpacity>

        <TouchableOpacity style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }, isDark ? SHADOWS.dark : SHADOWS.light]} onPress={() => router.push('/add-note')} activeOpacity={0.7}>
          <View style={[styles.iconContainer, { backgroundColor: COLORS.success + '15' }]}>
            <Ionicons name="add-circle" size={28} color={COLORS.success} />
          </View>
          <View style={styles.cardTextContainer}>
            <Text style={[styles.cardTitle, { color: theme.text }]}>{t('addNoteTitle')}</Text>
            <Text style={[styles.cardSub, { color: theme.subText }]}>{t('addNoteSub')}</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={theme.subText} />
        </TouchableOpacity>
      </View>

      <View style={styles.recentSection}>
        <View style={styles.recentHeader}>
          <Text style={[styles.recentTitle, { color: theme.text }]}>{t('recentNotes')}</Text>
          <TouchableOpacity onPress={() => router.push('/(tabs)/my-notes')}>
            <Text style={{ color: COLORS.primary, fontFamily: 'Poppins_500Medium', fontSize: 12 }}>{t('viewAll')}</Text>
          </TouchableOpacity>
        </View>

        {loadingNotes ? (
          <ActivityIndicator size="small" color={COLORS.primary} style={{ marginTop: 20 }} />
        ) : recentNotes.length === 0 ? (
          <View style={[styles.emptyRecent, { backgroundColor: theme.card, borderColor: theme.border }]}>
            <Text style={{ color: theme.subText, fontFamily: 'Poppins_400Regular', fontSize: 13 }}>{t('noNotes')}</Text>
          </View>
        ) : (
          recentNotes.map((note) => (
            <TouchableOpacity 
              key={note.id} 
              style={[styles.recentItem, { backgroundColor: theme.card, borderColor: theme.border }]}
              onPress={() => router.push({ pathname: '/edit-note', params: { id: note.id, title: note.title, content: note.content } })}
            >
              <View style={[styles.recentIcon, { backgroundColor: COLORS.primary + '10' }]}>
                <Ionicons name="reader-outline" size={18} color={COLORS.primary} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.recentItemTitle, { color: theme.text }]} numberOfLines={1}>{note.title}</Text>
                <Text style={[styles.recentItemSub, { color: theme.subText }]} numberOfLines={1}>{note.content}</Text>
              </View>
              <Ionicons name="chevron-forward" size={16} color={theme.border} />
            </TouchableOpacity>
          ))
        )}
      </View>

      <View style={{ flex: 1 }} />

      <TouchableOpacity style={[styles.logoutButton, { backgroundColor: COLORS.danger + '10' }]} onPress={handleLogout}>
        <Ionicons name="log-out-outline" size={20} color={COLORS.danger} />
        <Text style={[styles.logoutText, { color: COLORS.danger }]}>{t('logout')}</Text>
      </TouchableOpacity>

    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, padding: SIZES.lg, paddingTop: Platform.OS === 'ios' ? 60 : 50, paddingBottom: 30 },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: SIZES.xl },
  headerLeft: { flex: 1 },
  greeting: { fontFamily: 'Poppins_500Medium', fontSize: SIZES.body, marginBottom: 2 },
  title: { fontFamily: 'Poppins_700Bold', fontSize: SIZES.h2 },
  headerRight: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  iconBox: { width: 38, height: 38, borderRadius: SIZES.radius_md, borderWidth: 1, justifyContent: 'center', alignItems: 'center' },
  langButton: { paddingHorizontal: 8, height: 38, borderRadius: SIZES.radius_md, borderWidth: 1, justifyContent: 'center', alignItems: 'center' },
  langText: { fontFamily: 'Poppins_600SemiBold', fontSize: 11 },
  profileBadge: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 10, height: 38, borderRadius: SIZES.radius_md, borderWidth: 1, gap: 6 },
  profileEmail: { fontFamily: 'Poppins_600SemiBold', fontSize: 12, maxWidth: 80 },
  grid: { gap: SIZES.sm, marginBottom: SIZES.xl },
  card: { flexDirection: 'row', alignItems: 'center', padding: SIZES.md, borderRadius: SIZES.radius_lg, borderWidth: 1 },
  iconContainer: { width: 56, height: 56, borderRadius: SIZES.radius_md, justifyContent: 'center', alignItems: 'center', marginRight: SIZES.md },
  cardTextContainer: { flex: 1 },
  cardTitle: { fontFamily: 'Poppins_600SemiBold', fontSize: SIZES.h3, marginBottom: 2 },
  cardSub: { fontFamily: 'Poppins_400Regular', fontSize: SIZES.caption },
  recentSection: { marginBottom: SIZES.xl },
  recentHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: SIZES.md },
  recentTitle: { fontFamily: 'Poppins_600SemiBold', fontSize: 18 },
  emptyRecent: { padding: SIZES.md, borderRadius: SIZES.radius_md, borderWidth: 1, alignItems: 'center', borderStyle: 'dashed' },
  recentItem: { flexDirection: 'row', alignItems: 'center', padding: 12, borderRadius: SIZES.radius_md, borderWidth: 1, marginBottom: 8 },
  recentIcon: { width: 36, height: 36, borderRadius: 8, justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  recentItemTitle: { fontFamily: 'Poppins_500Medium', fontSize: 14, marginBottom: 2 },
  recentItemSub: { fontFamily: 'Poppins_400Regular', fontSize: 12 },
  logoutButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', padding: SIZES.md, borderRadius: SIZES.radius_md, marginTop: 'auto' },
  logoutText: { fontFamily: 'Poppins_600SemiBold', fontSize: SIZES.body, marginLeft: SIZES.sm }
});