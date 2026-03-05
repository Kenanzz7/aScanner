import * as Speech from 'expo-speech';
import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Image, ActivityIndicator, ScrollView, Share, useColorScheme, Platform } from 'react-native';
import * as ImagePicker from 'expo-image-picker'; 
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SIZES, SHADOWS } from '../../constants/theme';
import Toast from 'react-native-toast-message';
import { useTranslation } from 'react-i18next';

export default function ScannerScreen() {
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [imageBase64, setImageBase64] = useState<string | null>(null);
  const [extractedText, setExtractedText] = useState<string>('');
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [isModifying, setIsModifying] = useState<boolean>(false); 
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  
  const router = useRouter();
  const { t } = useTranslation();

  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const theme = isDark ? COLORS.dark : COLORS.light;
  const GEMINI_API_KEY = 'AIzaSyDkVhMhgiiZtIbPKY_wB63uq_IyPhMFt-s'; 

  const openCamera = async () => {
    const permissionResult = await ImagePicker.requestCameraPermissionsAsync();
    if (!permissionResult.granted) {
      Toast.show({ type: 'error', text1: t('error'), text2: t('camPermission') });
      return;
    }
    const result = await ImagePicker.launchCameraAsync({ allowsEditing: true, quality: 0.5, base64: true });
    if (!result.canceled && result.assets && result.assets[0].base64) {
      setImageUri(result.assets[0].uri);
      setImageBase64(result.assets[0].base64);
      setExtractedText(''); 
    }
  };

  const analyzeImage = async () => {
    if (!imageBase64) return;
    setIsAnalyzing(true);
    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${GEMINI_API_KEY}`;
      const requestBody = { contents: [{ parts: [{ text: "Bu şəkildəki mətni oxu. Əgər hərflər silinibsə və ya oxunmazdırsa, cümlənin məntiqinə uyğun bərpa et. Mənə yalnız təmiz, kopyalana bilən və səliqəli mətni qaytar." }, { inlineData: { mimeType: "image/jpeg", data: imageBase64 } }] }] };

      const response = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(requestBody) });
      const result = await response.json();

      if (result.error) { Toast.show({ type: 'error', text1: 'API Xətası', text2: result.error.message }); return; }

      if (result.candidates && result.candidates.length > 0) {
        setExtractedText(result.candidates[0].content.parts[0].text);
      } else { Toast.show({ type: 'error', text1: t('error'), text2: t('textNotFound') }); }
    } catch (error: any) { Toast.show({ type: 'error', text1: t('error'), text2: error.message }); } 
    finally { setIsAnalyzing(false); }
  };

  const modifyTextWithAI = async (actionType: 'az' | 'en' | 'summary') => {
    if (!extractedText) return;
    setIsModifying(true);
    try {
      let prompt = "";
      if (actionType === 'az') prompt = "Aşağıdakı mətni Azərbaycan dilinə tərcümə et. Mənə YALNIZ tərcümə olunmuş mətni qaytar:\n\n" + extractedText;
      if (actionType === 'en') prompt = "Aşağıdakı mətni İngilis dilinə tərcümə et. Mənə YALNIZ tərcüməni qaytar:\n\n" + extractedText;
      if (actionType === 'summary') prompt = "Aşağıdakı mətnin ən vacib hissələrini saxlayaraq qısa xülasəsini (summary) yaz. Yalnız xülasəni qaytar:\n\n" + extractedText;

      const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${GEMINI_API_KEY}`;
      const requestBody = { contents: [{ parts: [{ text: prompt }] }] };

      const response = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(requestBody) });
      const result = await response.json();

      if (result.candidates && result.candidates.length > 0) {
        setExtractedText(result.candidates[0].content.parts[0].text);
      }
    } catch (error: any) { Toast.show({ type: 'error', text1: t('error'), text2: 'Əməliyyat icra olunmadı.' }); } 
    finally { setIsModifying(false); }
  };

  const handleShare = async () => {
    try { await Share.share({ message: extractedText, title: t('scannerTitle') }); } 
    catch (error: any) { Toast.show({ type: 'error', text1: 'Paylaşım Xətası', text2: error.message }); }
  };

  const handleSpeech = () => {
    if (isSpeaking) {
      Speech.stop();
      setIsSpeaking(false);
    } else {
      Speech.speak(extractedText, {
        onDone: () => setIsSpeaking(false),
        onStopped: () => setIsSpeaking(false),
      });
      setIsSpeaking(true);
    }
  };

  return (
    <ScrollView contentContainerStyle={[styles.scrollContainer, { backgroundColor: theme.background }]}>
      <Text style={[styles.headerTitle, { color: theme.text }]}>{t('scannerTitle')}</Text>
      
      {!imageUri ? (
        <View style={styles.placeholderContainer}>
          <View style={[styles.iconWrapper, { backgroundColor: theme.card, borderColor: theme.border, borderWidth: 1 }]}>
            <Ionicons name="camera-outline" size={60} color={COLORS.primary} />
          </View>
          <Text style={[styles.placeholderText, { color: theme.subText }]}>{t('scanPlaceholder')}</Text>
          <TouchableOpacity style={[styles.cameraButton, { backgroundColor: COLORS.primary }, isDark ? SHADOWS.dark : SHADOWS.light]} onPress={openCamera} activeOpacity={0.8}>
            <Ionicons name="camera" size={20} color="#fff" style={{ marginRight: SIZES.sm }} />
            <Text style={styles.buttonText}>{t('openCamera')}</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <View style={styles.imageContainer}>
          <Image source={{ uri: imageUri }} style={[styles.image, { borderColor: theme.border }]} />
          
          {isAnalyzing ? (
            <ActivityIndicator size="large" color={COLORS.primary} style={styles.loader} />
          ) : (
            !extractedText && (
              <TouchableOpacity style={[styles.analyzeButton, { backgroundColor: COLORS.primary }, isDark ? SHADOWS.dark : SHADOWS.light]} onPress={analyzeImage} activeOpacity={0.8}>
                <Text style={styles.buttonText}>{t('extractTextBtn')}</Text>
              </TouchableOpacity>
            )
          )}
          
          {extractedText ? (
            <View style={[styles.resultContainer, { backgroundColor: theme.card, borderColor: theme.border }]}>
              <Text style={[styles.resultLabel, { color: theme.subText }]}>{t('resultLabel')}</Text>
              <Text style={[styles.resultText, { color: theme.text }]}>{extractedText}</Text>
              
              <Text style={styles.magicLabel}>{t('aiEditLabel')}</Text>
              {isModifying ? (
                <ActivityIndicator size="small" color={COLORS.secondary} style={styles.loader} />
              ) : (
                <View style={styles.magicRow}>
                  <TouchableOpacity style={[styles.magicButton, { backgroundColor: theme.inputBg, borderColor: theme.border }]} onPress={() => modifyTextWithAI('az')} activeOpacity={0.7}>
                    <Text style={[styles.magicButtonText, { color: COLORS.secondary }]}>🇦🇿 AZ</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={[styles.magicButton, { backgroundColor: theme.inputBg, borderColor: theme.border }]} onPress={() => modifyTextWithAI('en')} activeOpacity={0.7}>
                    <Text style={[styles.magicButtonText, { color: COLORS.secondary }]}>🇬🇧 EN</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={[styles.magicButton, { backgroundColor: theme.inputBg, borderColor: theme.border }]} onPress={() => modifyTextWithAI('summary')} activeOpacity={0.7}>
                    <Text style={[styles.magicButtonText, { color: COLORS.secondary }]}>{t('summaryBtn')}</Text>
                  </TouchableOpacity>
                </View>
              )}

              <View style={styles.actionRow}>
                <TouchableOpacity style={[styles.actionBtn, { backgroundColor: COLORS.success }]} onPress={() => router.push({ pathname: '/add-note', params: { scannedText: extractedText } })} activeOpacity={0.8}>
                  <Text style={styles.actionBtnText}>{t('saveNoteBtn')}</Text>
                </TouchableOpacity>
                
                <TouchableOpacity style={[styles.actionBtn, { backgroundColor: COLORS.primary }]} onPress={handleShare} activeOpacity={0.8}>
                  <Text style={styles.actionBtnText}>{t('shareBtn')}</Text>
                </TouchableOpacity>
                
                <TouchableOpacity style={[styles.actionBtn, { backgroundColor: COLORS.secondary }]} onPress={handleSpeech} activeOpacity={0.8}>
                  <Text style={styles.actionBtnText}>{isSpeaking ? t('stopBtn') : t('readBtn')}</Text>
                </TouchableOpacity>
              </View>

            </View>
          ) : null}
          
          <TouchableOpacity style={styles.resetButton} onPress={() => setImageUri(null)}>
            <Ionicons name="refresh" size={18} color={COLORS.danger} style={{ marginRight: 6 }} />
            <Text style={styles.resetButtonText}>{t('retakeBtn')}</Text>
          </TouchableOpacity>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollContainer: { flexGrow: 1, padding: SIZES.lg, alignItems: 'center', paddingBottom: 50, paddingTop: Platform.OS === 'ios' ? 60 : 50 },
  headerTitle: { fontFamily: 'Poppins_700Bold', fontSize: SIZES.h2, marginBottom: SIZES.lg, alignSelf: 'flex-start' },
  placeholderContainer: { alignItems: 'center', justifyContent: 'center', flex: 1, width: '100%' },
  iconWrapper: { padding: SIZES.xl, borderRadius: 100, marginBottom: SIZES.md },
  placeholderText: { fontFamily: 'Poppins_400Regular', fontSize: SIZES.body, marginBottom: SIZES.xl, textAlign: 'center' },
  cameraButton: { flexDirection: 'row', paddingVertical: 16, paddingHorizontal: SIZES.xl, borderRadius: SIZES.radius_lg, width: '90%', alignItems: 'center', justifyContent: 'center' },
  imageContainer: { alignItems: 'center', width: '100%' },
  image: { width: '100%', height: 280, borderRadius: SIZES.radius_lg, marginBottom: SIZES.lg, resizeMode: 'cover', borderWidth: 1 },
  analyzeButton: { paddingVertical: 16, paddingHorizontal: SIZES.xl, borderRadius: SIZES.radius_lg, width: '100%', alignItems: 'center', marginBottom: SIZES.md },
  loader: { marginVertical: SIZES.lg },
  resultContainer: { width: '100%', padding: SIZES.lg, borderRadius: SIZES.radius_lg, borderWidth: 1, marginBottom: SIZES.lg },
  resultLabel: { fontFamily: 'Poppins_600SemiBold', fontSize: SIZES.caption, marginBottom: SIZES.xs },
  resultText: { fontFamily: 'Poppins_400Regular', fontSize: SIZES.body, lineHeight: 24, marginBottom: SIZES.lg },
  magicLabel: { fontFamily: 'Poppins_600SemiBold', fontSize: SIZES.caption, color: COLORS.secondary, marginBottom: SIZES.sm },
  magicRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: SIZES.xl },
  magicButton: { borderWidth: 1, paddingVertical: 10, paddingHorizontal: 10, borderRadius: SIZES.radius_md, flex: 1, marginHorizontal: 4, alignItems: 'center' },
  magicButtonText: { fontFamily: 'Poppins_600SemiBold', fontSize: 12 },
  actionRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 8 },
  actionBtn: { paddingVertical: 14, borderRadius: SIZES.radius_md, alignItems: 'center', flex: 1 },
  actionBtnText: { color: '#ffffff', fontFamily: 'Poppins_600SemiBold', fontSize: 12 },
  resetButton: { flexDirection: 'row', alignItems: 'center', paddingVertical: SIZES.md, marginTop: SIZES.sm },
  resetButtonText: { color: COLORS.danger, fontFamily: 'Poppins_600SemiBold', fontSize: SIZES.body },
  buttonText: { color: '#ffffff', fontFamily: 'Poppins_600SemiBold', fontSize: SIZES.body }
});