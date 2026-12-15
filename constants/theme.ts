export type ThemeMode = 'light' | 'dark';

export type ThemeColors = {
  ink: string;
  muted: string;
  line: string;
  paper: string;
  canvas: string;
  teal: string;
  tealLight: string;
  green: string;
  greenBg: string;
  amber: string;
  amberBg: string;
  blue: string;
  cyan: string;
  brown: string;
  red: string;
  noticeBg: string;
  noticeText: string;
  heroBg: string;
  mapBg: string;
  inputPlaceholder: string;
};

export const LIGHT_COLORS: ThemeColors = {
  ink: '#14201E',
  muted: '#54675F',
  line: '#D3DFDA',
  paper: '#FFFFFF',
  canvas: '#E8F0ED',
  teal: '#0F6B63',
  tealLight: '#DAEFEA',
  green: '#1B7F47',
  greenBg: '#DCF2E4',
  amber: '#B87D00',
  amberBg: '#F9EED7',
  blue: '#2A78A8',
  cyan: '#0B8A96',
  brown: '#8A5A33',
  red: '#B3261E',
  noticeBg: '#F5F1E8',
  noticeText: '#66512F',
  heroBg: '#B8DBD0',
  mapBg: '#DDE9E1',
  inputPlaceholder: '#71837D',
};

export const DARK_COLORS: ThemeColors = {
  ink: '#EAF3F0',
  muted: '#9FB3AC',
  line: '#2A3F3A',
  paper: '#162320',
  canvas: '#0D1715',
  teal: '#2CB1A3',
  tealLight: '#173833',
  green: '#39B86D',
  greenBg: '#163523',
  amber: '#E5A93B',
  amberBg: '#332814',
  blue: '#5BA9D9',
  cyan: '#2EC4D4',
  brown: '#C68B59',
  red: '#F28B82',
  noticeBg: '#272219',
  noticeText: '#E8D5B5',
  heroBg: '#1D423A',
  mapBg: '#172824',
  inputPlaceholder: '#7C938B',
};

export function getThemeColors(mode: ThemeMode): ThemeColors {
  return mode === 'dark' ? DARK_COLORS : LIGHT_COLORS;
}
