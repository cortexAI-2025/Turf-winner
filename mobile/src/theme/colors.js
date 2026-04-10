/**
 * OSHAR MAARIF - Design System
 * Dark mode premium palette
 */

export const Colors = {
  // Background hierarchy
  background: '#0A0E1A',
  surface: '#111827',
  surfaceElevated: '#1C2333',
  surfaceBorder: '#2D3748',

  // Brand primary
  primary: '#3B82F6',       // Blue - neutral / info
  primaryLight: '#60A5FA',
  primaryDark: '#1D4ED8',

  // Value indicators
  value: '#10B981',         // Green - VALUE BET (undervalued)
  valueLight: '#34D399',
  valueBg: '#064E3B',

  risk: '#EF4444',          // Red - OVERVALUED / risk
  riskLight: '#FCA5A5',
  riskBg: '#7F1D1D',

  fair: '#3B82F6',          // Blue - FAIR
  fairBg: '#1E3A5F',

  // Score colors
  scoreHigh: '#10B981',     // 70-100
  scoreMid: '#F59E0B',      // 40-70
  scoreLow: '#EF4444',      // 0-40

  // Text
  textPrimary: '#F9FAFB',
  textSecondary: '#9CA3AF',
  textMuted: '#4B5563',
  textInverse: '#111827',

  // Accent
  gold: '#F59E0B',
  goldLight: '#FCD34D',

  // Difficulty
  difficultyEasy: '#10B981',
  difficultyMedium: '#F59E0B',
  difficultyHard: '#EF4444',

  // Tabs / navigation
  tabActive: '#3B82F6',
  tabInactive: '#4B5563',

  // Charts
  chartLine: '#3B82F6',
  chartFill: 'rgba(59, 130, 246, 0.15)',
  chartGrid: '#1F2937',

  // Status
  success: '#10B981',
  warning: '#F59E0B',
  error: '#EF4444',
  info: '#3B82F6',
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const FontSize = {
  xs: 11,
  sm: 13,
  md: 15,
  lg: 17,
  xl: 20,
  xxl: 24,
  xxxl: 30,
  display: 38,
};

export const BorderRadius = {
  sm: 6,
  md: 10,
  lg: 16,
  xl: 24,
  full: 999,
};

export const Shadow = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
    elevation: 3,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 6,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.5,
    shadowRadius: 16,
    elevation: 10,
  },
};

export function getScoreColor(score) {
  if (score >= 70) return Colors.scoreHigh;
  if (score >= 45) return Colors.scoreMid;
  return Colors.scoreLow;
}

export function getValueColor(tag) {
  switch (tag) {
    case 'VALUE BET': return Colors.value;
    case 'OVERVALUED': return Colors.risk;
    default: return Colors.fair;
  }
}

export function getDifficultyColor(difficulty) {
  switch (difficulty) {
    case 'Easy': return Colors.difficultyEasy;
    case 'Medium': return Colors.difficultyMedium;
    case 'Hard': return Colors.difficultyHard;
    default: return Colors.textSecondary;
  }
}

export default Colors;
