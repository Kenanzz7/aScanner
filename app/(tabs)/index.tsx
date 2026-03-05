import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ActivityIndicator, useColorScheme, KeyboardAvoidingView, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { auth } from '../../firebaseConfig'; 
import { signInWithEmailAndPassword, createUserWithEmailAndPassword, onAuthStateChanged } from 'firebase/auth';
// YENİ: Dizayn sistemimiz və Paketlərimiz
import Toast from 'react-native-toast-message';
import { COLORS, SIZES, SHADOWS } from '../../constants/theme';
import { Ionicons } from '@expo/vector-icons';

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isChecking, setIsChecking] = useState(true); 
  const [isLoading, setIsLoading] = useState(false); // Düyməyə basanda fırlanan animasiya üçün
  const router = useRouter();

  // --- MƏRKƏZİ DİZAYN (THEME) ---
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const theme = isDark ? COLORS.dark : COLORS.light;

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        router.replace('/dashboard'); 
      } else {
        setIsChecking(false);
      }
    });
    return unsubscribe;
  }, []);

  const handleLogin = async () => {
    if (!email || !password) {
      // YENİ: Alert əvəzinə müasir Toast bildirişi
      Toast.show({ type: 'error', text1: 'Xəta ⚠️', text2: 'Zəhmət olmasa e-poçt və şifrəni daxil edin.' });
      return;
    }
    setIsLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email, password);
      Toast.show({ type: 'success', text1: 'Uğurlu Giriş! 🎉', text2: 'Skaner AI-a xoş gəldiniz.' });
    } catch (error: any) {
      Toast.show({ type: 'error', text1: 'Giriş Xətası', text2: 'Şifrə və ya e-poçt səhvdir.' });
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegister = async () => {
    if (!email || !password) {
      Toast.show({ type: 'error', text1: 'Xəta ⚠️', text2: 'Zəhmət olmasa e-poçt və şifrəni daxil edin.' });
      return;
    }
    setIsLoading(true);
    try {
      await createUserWithEmailAndPassword(auth, email, password);
      Toast.show({ type: 'success', text1: 'Təbriklər! 🥳', text2: 'Hesab uğurla yaradıldı. İndi daxil olursunuz...' });
    } catch (error: any) {
      Toast.show({ type: 'error', text1: 'Qeydiyyat Xətası', text2: error.message });
    } finally {
      setIsLoading(false);
    }
  };

  if (isChecking) {
    return (
      <View style={[styles.center, { backgroundColor: theme.background }]}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  return (
    // YENİ: Klaviaturanın ekranı bağlamaması üçün xüsusi View
    <KeyboardAvoidingView 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={[styles.container, { backgroundColor: theme.background }]}
    >
      <View style={styles.headerContainer}>
        <View style={[styles.iconWrapper, { backgroundColor: COLORS.primary + '15' }]}>
          <Ionicons name="scan-circle" size={80} color={COLORS.primary} />
        </View>
        <Text style={[styles.title, { color: theme.text }]}>Scanner AI</Text>
        <Text style={[styles.subtitle, { color: theme.subText }]}>Ağıllı köməkçinizə daxil olun</Text>
      </View>
      
      <View style={styles.formContainer}>
        {/* E-poçt İputu */}
        <View style={[styles.inputContainer, { backgroundColor: theme.inputBg, borderColor: theme.border }]}>
          <Ionicons name="mail-outline" size={20} color={theme.subText} style={styles.inputIcon} />
          <TextInput
            style={[styles.input, { color: theme.text }]}
            placeholder="E-poçt ünvanı"
            placeholderTextColor={theme.subText}
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            keyboardType="email-address"
          />
        </View>
        
        {/* Şifrə İputu */}
        <View style={[styles.inputContainer, { backgroundColor: theme.inputBg, borderColor: theme.border }]}>
          <Ionicons name="lock-closed-outline" size={20} color={theme.subText} style={styles.inputIcon} />
          <TextInput
            style={[styles.input, { color: theme.text }]}
            placeholder="Şifrə (min. 6 simvol)"
            placeholderTextColor={theme.subText}
            value={password}
            onChangeText={setPassword}
            secureTextEntry
          />
        </View>
        
        {/* Düymələr */}
        <TouchableOpacity 
          style={[styles.button, { backgroundColor: COLORS.primary }, isDark ? SHADOWS.dark : SHADOWS.light]} 
          onPress={handleLogin}
          disabled={isLoading}
        >
          {isLoading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Giriş Et</Text>}
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.button, styles.registerButton, { borderColor: COLORS.primary }]} 
          onPress={handleRegister}
          disabled={isLoading}
        >
          <Text style={[styles.buttonText, { color: COLORS.primary }]}>Yeni Hesab Yarat</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  container: { flex: 1, padding: SIZES.lg, justifyContent: 'center' },
  headerContainer: { alignItems: 'center', marginBottom: SIZES.xxl },
  iconWrapper: { padding: SIZES.xs, borderRadius: 100, marginBottom: SIZES.md },
  
  // YENİ: Poppins şriftinin tətbiqi
  title: { fontFamily: 'Poppins_700Bold', fontSize: SIZES.h1, marginBottom: SIZES.xs },
  subtitle: { fontFamily: 'Poppins_400Regular', fontSize: SIZES.body },
  
  formContainer: { width: '100%' },
  inputContainer: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderRadius: SIZES.radius_md, paddingHorizontal: SIZES.md, marginBottom: SIZES.md, height: 56 },
  inputIcon: { marginRight: SIZES.sm },
  input: { flex: 1, fontFamily: 'Poppins_400Regular', fontSize: SIZES.body, height: '100%' },
  
  button: { height: 56, borderRadius: SIZES.radius_md, justifyContent: 'center', alignItems: 'center', marginBottom: SIZES.md },
  buttonText: { fontFamily: 'Poppins_600SemiBold', fontSize: SIZES.body, color: '#fff' },
  registerButton: { backgroundColor: 'transparent', borderWidth: 2, elevation: 0, shadowOpacity: 0 },
});