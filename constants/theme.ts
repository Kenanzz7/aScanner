// constants/theme.ts

export const COLORS = {
  // Əsas rənglər (Brand)
  primary: '#4361EE',    // Premium Mavi (Startaplar üçün çox populyardır)
  secondary: '#7209B7',  // Sehrli funksiyalar (AI) üçün Bənövşəyi
  success: '#2EC4B6',    // Uğurlu əməliyyatlar üçün (Məs: Qeyd edildi)
  danger: '#E71D36',     // Silmək və xətalar üçün
  warning: '#FF9F1C',    // Limit və bildirişlər üçün (Məs: Pro-ya keç)

  // İşıqlı Rejim (Light Mode)
  light: {
    background: '#F8F9FA',
    card: '#FFFFFF',
    text: '#2B2D42',
    subText: '#8D99AE',
    border: '#EDF2F4',
    inputBg: '#F1F3F5',
  },
  
  // Qaranlıq Rejim (Dark Mode)
  dark: {
    background: '#121212',
    card: '#1E1E1E',
    text: '#F8F9FA',
    subText: '#A1A1AA',
    border: '#27272A',
    inputBg: '#27272A',
  }
};

export const SIZES = {
  // Kənar boşluqları (Padding/Margin)
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 40,

  // Şrift ölçüləri (Typography)
  h1: 32,
  h2: 24,
  h3: 20,
  body: 16,
  caption: 14,
  small: 12,

  // Kənar yuvarlaqlığı (Border Radius)
  radius_sm: 8,
  radius_md: 12,
  radius_lg: 16,
  radius_xl: 24,
};

export const SHADOWS = {
  // Yüngül, müasir kölgələr (Light mode üçün)
  light: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 3, // Android üçün
  },
  // Tünd rejimdə kölgə çox bilinmir deyə border istifadə edəcəyik, amma yenə də saxlayırıq
  dark: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 5,
  }
};