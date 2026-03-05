import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import AsyncStorage from '@react-native-async-storage/async-storage';

const resources = {
  az: {
    translation: {
      // Dashboard & Layout
      tabHome: "Ana Səhifə",
      tabScanner: "Skaner",
      tabNotes: "Qeydlər",
      welcome: "Xoş gəldiniz,",
      dashboard: "İdarəetmə Paneli",
      scannerTitle: "Skaner AI",
      scannerSub: "Mətni kameradan oxut",
      notesTitle: "Şəxsi Qeydlərim",
      notesSub: "Buludda saxlanılanlar",
      addNoteTitle: "Əllə Qeyd Yaz",
      addNoteSub: "Yeni məlumat daxil et",
      recentNotes: "Son Qeydlər",
      viewAll: "Hamısına bax",
      noNotes: "Hələ heç bir qeyd yoxdur.",
      logout: "Hesabdan Çıx",
      proAccount: "PRO HESAB",
      freeAccount: "PULSUZ",
      logoutSuccessTitle: "Görüşənədək! 👋",
      logoutSuccessDesc: "Hesabdan uğurla çıxış etdiniz.",
      error: "Xəta",
      
      // Skaner
      scanPlaceholder: "Mətn olan bir sənədin şəklini çəkin",
      openCamera: "Kameranı Aç",
      extractTextBtn: "✨ Mətni Çıxar (AI)",
      resultLabel: "Nəticə:",
      aiEditLabel: "✨ AI ilə Redaktə Et:",
      summaryBtn: "✂️ Xülasə",
      saveNoteBtn: "💾 Qeyd Et",
      shareBtn: "📤 Paylaş",
      readBtn: "🔊 Oxu",
      stopBtn: "🛑 Dayan",
      retakeBtn: "Yenidən Çək",
      limitReached: "Limit Bitdi ⚠️",
      limitDesc: "Siz pulsuz 10 skan limitinizi doldurmusunuz.",
      textNotFound: "Mətn tapılmadı.",
      camPermission: "Skan etmək üçün kameraya icazə verməlisiniz.",
      searchPlaceholder: "Qeydlərdə axtar...",
      editBtn: "Redaktə",
      deleteBtn: "Sil",
      deleteConfirmTitle: "Qeydi Sil",
      deleteConfirmDesc: "Bu qeydi silmək istədiyinizə əminsiniz?",
      cancelBtn: "Ləğv et",
      deleteSuccess: "Qeyd uğurla silindi!",
      titlePlaceholder: "Başlıq...",
      contentPlaceholder: "Qeydlərinizi buraya yazın...",
      saveBtn: "Yadda Saxla",
      titleRequired: "Başlıq mütləqdir",
      noteSaved: "Qeyd uğurla yadda saxlanıldı!",
      updateBtn: "Yenilə",
      noteUpdated: "Qeyd uğurla yeniləndi!",
      pdfExportBtn: "PDF kimi İxrac et",
      pdfLimitReached: "PDF Limiti Bitdi ⚠️",
      pdfLimitDesc: "Siz pulsuz 5 PDF limitinizi doldurmusunuz.",
      pdfSuccess: "PDF yaradıldı və paylaşıldı!",
      pdfError: "PDF yaradılarkən xəta oldu"
    }
  },
  en: {
    translation: {
      // Dashboard & Layout
      tabHome: "Home",
      tabScanner: "Scanner",
      tabNotes: "Notes",
      welcome: "Welcome,",
      dashboard: "Dashboard",
      scannerTitle: "Scanner AI",
      scannerSub: "Scan text from camera",
      notesTitle: "My Notes",
      notesSub: "Saved in the cloud",
      addNoteTitle: "Write Note",
      addNoteSub: "Enter new info",
      recentNotes: "Recent Notes",
      viewAll: "View All",
      noNotes: "No notes yet.",
      logout: "Log Out",
      proAccount: "PRO ACCOUNT",
      freeAccount: "FREE",
      logoutSuccessTitle: "See you! 👋",
      logoutSuccessDesc: "Logged out successfully.",
      error: "Error",

      // Skaner
      scanPlaceholder: "Take a picture of a document with text",
      openCamera: "Open Camera",
      extractTextBtn: "✨ Extract Text (AI)",
      resultLabel: "Result:",
      aiEditLabel: "✨ Edit with AI:",
      summaryBtn: "✂️ Summary",
      saveNoteBtn: "💾 Save",
      shareBtn: "📤 Share",
      readBtn: "🔊 Read",
      stopBtn: "🛑 Stop",
      retakeBtn: "Retake",
      limitReached: "Limit Reached ⚠️",
      limitDesc: "You have reached your 10 free scans limit.",
      textNotFound: "No text found.",
      camPermission: "You need to grant camera permission to scan.",
      searchPlaceholder: "Search in notes...",
      editBtn: "Edit",
      deleteBtn: "Delete",
      deleteConfirmTitle: "Delete Note",
      deleteConfirmDesc: "Are you sure you want to delete this note?",
      cancelBtn: "Cancel",
      deleteSuccess: "Note deleted successfully!",
      titlePlaceholder: "Title...",
      contentPlaceholder: "Write your notes here...",
      saveBtn: "Save",
      titleRequired: "Title is required",
      noteSaved: "Note saved successfully!",
      updateBtn: "Update",
      noteUpdated: "Note updated successfully!",
      pdfExportBtn: "Export as PDF",
      pdfLimitReached: "PDF Limit Reached ⚠️",
      pdfLimitDesc: "You have reached your 5 free PDF limit.",
      pdfSuccess: "PDF created and shared!",
      pdfError: "Error creating PDF"
    }
  }
};

i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: 'az', 
    fallbackLng: 'en',
    compatibilityJSON: 'v4', 
    interpolation: { escapeValue: false }
  });

AsyncStorage.getItem('appLanguage').then((lang) => {
  if (lang) {
    i18n.changeLanguage(lang);
  }
});

export default i18n;