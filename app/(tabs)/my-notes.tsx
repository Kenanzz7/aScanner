import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, StyleSheet, ActivityIndicator, TouchableOpacity, Alert, useColorScheme, TextInput, Platform } from 'react-native';
import { collection, onSnapshot, query, where, doc, deleteDoc } from 'firebase/firestore';
import { onAuthStateChanged } from 'firebase/auth';
import { db, auth } from '../../firebaseConfig'; 
import { useRouter } from 'expo-router'; 
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';

// YENİ: Dizayn, Tərcümə və Bildiriş paketləri
import { COLORS, SIZES, SHADOWS } from '../../constants/theme';
import Toast from 'react-native-toast-message';
import { useTranslation } from 'react-i18next';

export default function MyNotesScreen() {
  const [notes, setNotes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  
  const router = useRouter();
  const { t } = useTranslation();

  // --- MƏRKƏZİ DİZAYN (THEME) ---
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const theme = isDark ? COLORS.dark : COLORS.light;

  useEffect(() => {
    let unsubscribeSnapshot: any = null;

    const unsubscribeAuth = onAuthStateChanged(auth, (user) => {
      if (user) {
        // Oflayn yaddaşın oxunması
        const loadOfflineData = async () => {
          try {
            const cachedNotes = await AsyncStorage.getItem(`@notes_${user.uid}`);
            if (cachedNotes) {
              setNotes(JSON.parse(cachedNotes));
              setLoading(false);
            }
          } catch (e) {
            console.log("Oflayn yaddaş xətası:", e);
          }
        };
        loadOfflineData();

        // Firebase-dən real-vaxt məlumat axını
        const q = query(collection(db, 'notes'), where('userId', '==', user.uid));
        unsubscribeSnapshot = onSnapshot(q, async (snapshot) => {
          const notesArray: any[] = [];
          snapshot.forEach((doc) => { notesArray.push({ id: doc.id, ...doc.data() }); });
          notesArray.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
          
          setNotes(notesArray);
          setLoading(false);

          try {
            await AsyncStorage.setItem(`@notes_${user.uid}`, JSON.stringify(notesArray));
          } catch (e) {}
        });

      } else {
        setNotes([]);
        if (unsubscribeSnapshot) unsubscribeSnapshot();
      }
    });

    return () => {
      unsubscribeAuth();
      if (unsubscribeSnapshot) unsubscribeSnapshot();
    };
  }, []);

  const handleDelete = async (id: string) => {
    // Silmə təsdiqi üçün Alert saxlayırıq, çünki bu standart UX qərarıdır
    Alert.alert(t('deleteConfirmTitle'), t('deleteConfirmDesc'), [
      { text: t('cancelBtn'), style: "cancel" },
      { text: t('deleteBtn'), style: "destructive", onPress: async () => {
          try { 
            await deleteDoc(doc(db, 'notes', id)); 
            Toast.show({ type: 'success', text1: '✅', text2: t('deleteSuccess') });
          } 
          catch (error: any) { Toast.show({ type: 'error', text1: t('error'), text2: error.message }); }
        }
      }
    ]);
  };

  const filteredNotes = notes.filter(note => 
    note.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
    note.content.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <Text style={[styles.headerTitle, { color: theme.text }]}>{t('notesTitle')}</Text>
      
      {/* Axtarış Paneli */}
      <View style={[styles.searchContainer, { backgroundColor: theme.inputBg, borderColor: theme.border }]}>
        <Ionicons name="search" size={20} color={theme.subText} style={styles.searchIcon} />
        <TextInput
          style={[styles.searchInput, { color: theme.text }]}
          placeholder={t('searchPlaceholder')}
          placeholderTextColor={theme.subText}
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity onPress={() => setSearchQuery('')}>
            <Ionicons name="close-circle" size={20} color={theme.subText} />
          </TouchableOpacity>
        )}
      </View>

      {loading ? (
        <ActivityIndicator size="large" color={COLORS.primary} style={{ marginTop: 50 }} />
      ) : filteredNotes.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="document-text-outline" size={60} color={theme.border} />
          <Text style={[styles.emptyText, { color: theme.subText }]}>{t('noNotes')}</Text>
        </View>
      ) : (
        <FlatList
          data={filteredNotes}
          keyExtractor={(item) => item.id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 20 }}
          renderItem={({ item }) => (
            <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }, isDark ? SHADOWS.dark : SHADOWS.light]}>
              <View style={styles.textContainer}>
                <Text style={[styles.title, { color: theme.text }]}>{item.title}</Text>
                <Text style={[styles.content, { color: theme.subText }]} numberOfLines={3}>{item.content}</Text>
              </View>
              
              <View style={styles.buttonRow}>
                <TouchableOpacity style={[styles.actionButton, { backgroundColor: COLORS.warning + '15' }]} onPress={() => router.push({ pathname: '/edit-note', params: { id: item.id, title: item.title, content: item.content } })}>
                  <Ionicons name="pencil" size={14} color={COLORS.warning} style={{ marginRight: 4 }} />
                  <Text style={[styles.actionButtonText, { color: COLORS.warning }]}>{t('editBtn')}</Text>
                </TouchableOpacity>
                
                <TouchableOpacity style={[styles.actionButton, { backgroundColor: COLORS.danger + '15' }]} onPress={() => handleDelete(item.id)}>
                  <Ionicons name="trash" size={14} color={COLORS.danger} style={{ marginRight: 4 }} />
                  <Text style={[styles.actionButtonText, { color: COLORS.danger }]}>{t('deleteBtn')}</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: SIZES.lg, paddingTop: Platform.OS === 'ios' ? 60 : 50 },
  headerTitle: { fontFamily: 'Poppins_700Bold', fontSize: SIZES.h2, marginBottom: SIZES.lg },
  
  searchContainer: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: SIZES.md, paddingVertical: 12, borderRadius: SIZES.radius_md, borderWidth: 1, marginBottom: SIZES.lg },
  searchIcon: { marginRight: SIZES.sm },
  searchInput: { flex: 1, fontFamily: 'Poppins_400Regular', fontSize: 14, height: 24, padding: 0 },
  
  emptyContainer: { alignItems: 'center', justifyContent: 'center', marginTop: 50 },
  emptyText: { fontFamily: 'Poppins_500Medium', fontSize: SIZES.body, marginTop: SIZES.md },
  
  card: { padding: SIZES.md, borderRadius: SIZES.radius_lg, marginBottom: SIZES.md, borderWidth: 1 },
  textContainer: { marginBottom: SIZES.md },
  title: { fontFamily: 'Poppins_600SemiBold', fontSize: 16, marginBottom: 4 },
  content: { fontFamily: 'Poppins_400Regular', fontSize: 14, lineHeight: 22 },
  
  buttonRow: { flexDirection: 'row', justifyContent: 'flex-end', gap: 10, borderTopWidth: 1, borderTopColor: '#00000010', paddingTop: SIZES.sm },
  actionButton: { flexDirection: 'row', paddingVertical: 6, paddingHorizontal: 12, borderRadius: SIZES.radius_sm, alignItems: 'center' },
  actionButtonText: { fontFamily: 'Poppins_600SemiBold', fontSize: 12 }
});