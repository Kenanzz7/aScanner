import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator, Alert, useColorScheme, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { doc, updateDoc, setDoc, getDoc } from 'firebase/firestore';
import { db, auth } from '../firebaseConfig'; // app qovluğundadır deyə tək nöqtəli yol

export default function PaywallScreen() {
  const [isUpgrading, setIsUpgrading] = useState(false);
  const router = useRouter();

  // --- MÖVZU (THEME) MƏNTİQİ ---
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const theme = {
    background: isDark ? '#121212' : '#f8f9fa',
    text: isDark ? '#ffffff' : '#333333',
    subText: isDark ? '#a4b0be' : '#666666',
    cardBg: isDark ? '#1e1e1e' : '#ffffff',
    border: isDark ? '#333333' : '#dddddd',
  };

  // PRO VERSİYAYA KEÇİD SİMULYASİYASI
  const handleUpgrade = async () => {
    const user = auth.currentUser;
    if (!user) return;

    setIsUpgrading(true);
    try {
      const userRef = doc(db, 'users', user.uid);
      const userSnap = await getDoc(userRef);

      // Əslində burada "Stripe" və ya "RevenueCat" kimi ödəniş sistemləri işə düşməlidir.
      // Biz hələlik sadəcə bazadakı "isPro" statusunu true edirik.
      if (userSnap.exists()) {
        await updateDoc(userRef, { isPro: true });
      } else {
        await setDoc(userRef, { scanCount: 0, pdfExportCount: 0, isPro: true });
      }

      Alert.alert("Təbriklər! 🥳", "Siz artıq PRO istifadəçisiniz! Bütün limitlər qaldırıldı.");
      router.back(); // Geri, qaldığı səhifəyə qayıdır
    } catch (error: any) {
      Alert.alert("Xəta", "Ödəniş zamanı xəta baş verdi.");
    } finally {
      setIsUpgrading(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={[styles.container, { backgroundColor: theme.background }]}>
      <TouchableOpacity style={styles.closeButton} onPress={() => router.back()}>
        <Ionicons name="close" size={30} color={theme.text} />
      </TouchableOpacity>

      <View style={styles.iconContainer}>
        <Ionicons name="diamond" size={80} color="#f39c12" />
      </View>

      <Text style={[styles.title, { color: theme.text }]}>Scanner AI <Text style={styles.proText}>PRO</Text></Text>
      <Text style={[styles.subtitle, { color: theme.subText }]}>Bütün məhdudiyyətləri qaldırın və gücün dadını çıxarın.</Text>

      <View style={[styles.featuresContainer, { backgroundColor: theme.cardBg, borderColor: theme.border }]}>
        <FeatureItem text="Limitsiz AI Mətn Çıxarışı (Skan)" />
        <FeatureItem text="Limitsiz Rəsmi PDF İxracı" />
        <FeatureItem text="Sürətli Tərcümə və Xülasə" />
        <FeatureItem text="Reklamsız İstifadə" />
      </View>

      <TouchableOpacity style={styles.buyButton} onPress={handleUpgrade} disabled={isUpgrading}>
        {isUpgrading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.buyButtonText}>Ömürlük PRO Al - 4.99 ₼</Text>
        )}
      </TouchableOpacity>

      <Text style={[styles.footerText, { color: theme.subText }]}>Birdəfəlik ödəniş. Aylıq abunə yoxdur.</Text>
    </ScrollView>
  );
}

// Kiçik köməkçi komponent (Siyahı maddələri üçün)
const FeatureItem = ({ text }: { text: string }) => (
  <View style={styles.featureItem}>
    <Ionicons name="checkmark-circle" size={24} color="#28a745" />
    <Text style={styles.featureText}>{text}</Text>
  </View>
);

const styles = StyleSheet.create({
  container: { flexGrow: 1, padding: 25, alignItems: 'center', justifyContent: 'center' },
  closeButton: { position: 'absolute', top: 50, right: 20, zIndex: 10 },
  iconContainer: { marginBottom: 20, marginTop: 40 },
  title: { fontSize: 32, fontWeight: 'bold', marginBottom: 10 },
  proText: { color: '#f39c12' },
  subtitle: { fontSize: 16, textAlign: 'center', marginBottom: 40, lineHeight: 24 },
  featuresContainer: { width: '100%', padding: 20, borderRadius: 16, borderWidth: 1, marginBottom: 40 },
  featureItem: { flexDirection: 'row', alignItems: 'center', marginBottom: 15 },
  featureText: { fontSize: 16, marginLeft: 15, color: '#333' }, // Burada rəngi dinamik etmək olar, amma qısa saxladıq
  buyButton: { backgroundColor: '#007BFF', width: '100%', paddingVertical: 18, borderRadius: 12, alignItems: 'center', elevation: 3, shadowColor: '#007BFF', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 5 },
  buyButtonText: { color: '#ffffff', fontSize: 18, fontWeight: 'bold' },
  footerText: { marginTop: 20, fontSize: 12 }
});