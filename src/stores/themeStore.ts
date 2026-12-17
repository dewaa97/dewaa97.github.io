import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type ThemeType = 'default' | 'retro' | 'glassy';

interface ThemeState {
  currentTheme: ThemeType;
  setTheme: (theme: ThemeType) => void;
  
  isDarkMode: boolean;
  toggleDarkMode: () => void;
  
  wallpaper: string;
  setWallpaper: (url: string) => void;
  
  wallpaperPresets: string[];
  addWallpaperPreset: (url: string) => void;
}

export const useThemeStore = create<ThemeState>()(
  persist(
    (set) => ({
      currentTheme: 'glassy',
      setTheme: (theme) => set({ currentTheme: theme, wallpaper: '' }),
      
      isDarkMode: false,
      toggleDarkMode: () => set((state) => ({ isDarkMode: !state.isDarkMode })),
      
      wallpaper: '',
      setWallpaper: (url) => set({ wallpaper: url }),
      
      wallpaperPresets: [
        'url(/wallpapers/marina-bay-blue-hour.jpg)',
        'radial-gradient(rgba(20,22,28,0.08) 1px, transparent 1px) 0 0 / 22px 22px, #EEF0F3',
      ],
      addWallpaperPreset: (url) => set((state) => ({ wallpaperPresets: [...state.wallpaperPresets, url] })),
    }),
    {
      name: 'theme-storage-v4',
    }
  )
);

export const themes = {
  default: {
    name: 'Ask',
    colors: {
      background: 'bg-[#EEF0F3]',
      foreground: 'text-foreground',
      windowBg: 'bg-white',
      windowBorder: 'border-black/[0.08]',
      topBarBg: 'bg-white/70 backdrop-blur-xl',
      topBarText: 'text-[#14161c]',
    },
    borderRadius: 'rounded-2xl',
    font: 'font-sans',
    shadow: 'shadow-[0_30px_70px_-20px_rgba(20,22,40,0.45)]',
    wallpapers: ['radial-gradient(rgba(20,22,28,0.08) 1px, transparent 1px) 0 0 / 22px 22px, #EEF0F3'],
    wallpaper: 'radial-gradient(rgba(20,22,28,0.08) 1px, transparent 1px) 0 0 / 22px 22px, #EEF0F3',
    iconStyle: 'default',
  },
  retro: {
    name: 'Retro Paper',
    colors: {
      background: 'bg-[#f4f1ea] dark:bg-[#2c2c2c]',
      foreground: 'text-[#2d2d2d] dark:text-[#e0e0e0]',
      windowBg: 'bg-[#fcfbf9] dark:bg-[#1a1a1a]',
      windowBorder: 'border-[#d0c8b6] dark:border-[#4a4a4a]',
      topBarBg: 'bg-[#ebe7de] dark:bg-[#333333]',
      topBarText: 'text-[#5c5c5c] dark:text-[#e0e0e0]',
    },
    borderRadius: 'rounded-lg',
    font: 'font-[IBM_Plex_Sans]', 
    shadow: 'shadow-[4px_4px_0px_0px_rgba(0,0,0,0.15)]',
    wallpapers: [
      'repeating-conic-gradient(from 270deg at 50% 100%, #0b1f3a 0deg 12deg, #f6e6c8 12deg 24deg, #b8232a 24deg 36deg)',
      'radial-gradient(1200px 800px at 20% 20%, rgba(255, 105, 180, 0.55), transparent 55%), radial-gradient(900px 700px at 75% 35%, rgba(255, 200, 87, 0.65), transparent 60%), radial-gradient(1000px 900px at 55% 85%, rgba(62, 180, 255, 0.55), transparent 65%), linear-gradient(180deg, #f7efe3, #efe3d0)',
      'linear-gradient(180deg, rgba(0,0,0,0.05), rgba(0,0,0,0.05)), repeating-linear-gradient(0deg, rgba(0,0,0,0.08) 0px, rgba(0,0,0,0.08) 1px, transparent 1px, transparent 6px), linear-gradient(135deg, #f4f1ea, #f9f6ef)',
      'radial-gradient(500px 400px at 20% 30%, rgba(255, 99, 132, 0.45), transparent 60%), radial-gradient(600px 500px at 80% 20%, rgba(54, 162, 235, 0.45), transparent 65%), radial-gradient(600px 600px at 60% 80%, rgba(255, 206, 86, 0.5), transparent 65%), linear-gradient(180deg, #fbf7ee, #f3e9d7)',
    ],
    wallpaper: 'repeating-conic-gradient(from 270deg at 50% 100%, #0b1f3a 0deg 12deg, #f6e6c8 12deg 24deg, #b8232a 24deg 36deg)',
    iconStyle: 'retro',
  },
  glassy: {
    name: 'Spatial',
    colors: {
      background: 'bg-transparent',
      foreground: 'text-foreground',
      windowBg: 'bg-white/75 backdrop-blur-2xl backdrop-saturate-150',
      windowBorder: 'border-white/60',
      topBarBg: 'bg-black/20 backdrop-blur-xl',
      topBarText: 'text-white',
    },
    borderRadius: 'rounded-[22px]',
    font: 'font-sans',
    shadow: 'shadow-[0_40px_90px_-24px_rgba(0,0,30,0.75)]',
    wallpapers: ['url(/wallpapers/marina-bay-blue-hour.jpg)'],
    wallpaper: 'url(/wallpapers/marina-bay-blue-hour.jpg)',
    iconStyle: 'glassy',
  }
};
