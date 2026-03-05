import React, { useState, useEffect } from 'react';
import { View, TextInput, TouchableOpacity, Text, StyleSheet, ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView, useColorScheme } from 'react-native';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db, auth } from '../firebaseConfig'; 
import { useRouter, useLocalSearchParams } from 'expo-router'; 
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SIZES, SHADOWS } from '../constants/theme';
import Toast from 'react-native-toast-message';
import { useTranslation } from 'react-i18next';

export default function AddNoteScreen() {
  const { scannedText } = useLocalSearchParams(); 
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  
  const router = useRouter();
  const { t } = useTranslation();

  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const theme = isDark ? COLORS.dark : COLORS.light;

  useEffect(() => {
    if (scannedText) {
      setContent(scannedText as string);
    }
  }, [scannedText]);

  const handleSave = async () => {
    if (!title.trim()) {
      Toast.show({ type: 'error', text1: t('error'), text2: t('titleRequired') });
      return;
    }
    setIsSaving(true);
    try {
      const user = auth.currentUser;
      if (user) {
        await addDoc(collection(db, 'notes'), {
          userId: user.uid,
          title,
          content,
          createdAt: serverTimestamp(),
        });
        Toast.show({ type: 'success', text1: '✅', text2: t('noteSaved') });
        router.back(); 
      }
    } catch (error: any) {
      Toast.show({ type: 'error', text1: t('error'), text2: error.message });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={[styles.container, { backgroundColor: theme.background }]}>
      
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={[styles.backButton, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <Ionicons name="arrow-back" size={24} color={theme.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: theme.text }]}>{t('addNoteTitle')}</Text>
        <View style={{ width: 44 }} />
      </View>

      <ScrollView style={styles.contentContainer} showsVerticalScrollIndicator={false}>
        <TextInput
          style={[styles.inputTitle, { color: theme.text, borderBottomColor: theme.border }]}
          placeholder={t('titlePlaceholder')}
          placeholderTextColor={theme.subText}
          value={title}
          onChangeText={setTitle}
        />
        <TextInput
          style={[styles.inputContent, { color: theme.text }]}
          placeholder={t('contentPlaceholder')}
          placeholderTextColor={theme.subText}
          value={content}
          onChangeText={setContent}
          multiline
          textAlignVertical="top"
        />
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity 
          style={[styles.saveButton, { backgroundColor: COLORS.primary }, isDark ? SHADOWS.dark : SHADOWS.light]} 
          onPress={handleSave} 
          disabled={isSaving}
          activeOpacity={0.8}
        >
          {isSaving ? <ActivityIndicator color="#fff" /> : (
            <>
              <Ionicons name="save-outline" size={20} color="#fff" style={{ marginRight: 8 }} />
              <Text style={styles.saveButtonText}>{t('saveBtn')}</Text>
            </>
          )}
        </TouchableOpacity>
      </View>

    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingTop: Platform.OS === 'ios' ? 60 : 50 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: SIZES.lg, marginBottom: SIZES.lg },
  backButton: { width: 44, height: 44, borderRadius: SIZES.radius_md, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { fontFamily: 'Poppins_600SemiBold', fontSize: 18 },
  contentContainer: { flex: 1, paddingHorizontal: SIZES.lg },
  inputTitle: { fontFamily: 'Poppins_700Bold', fontSize: 24, paddingVertical: SIZES.md, borderBottomWidth: 1, marginBottom: SIZES.md },
  inputContent: { flex: 1, fontFamily: 'Poppins_400Regular', fontSize: 16, lineHeight: 24, minHeight: 300 },
  footer: { padding: SIZES.lg, paddingBottom: Platform.OS === 'ios' ? 40 : SIZES.lg },
  saveButton: { flexDirection: 'row', height: 56, borderRadius: SIZES.radius_lg, alignItems: 'center', justifyContent: 'center' },
  saveButtonText: { color: '#fff', fontFamily: 'Poppins_600SemiBold', fontSize: 16 }
});