import { useThemeStore, themes } from '@/stores/themeStore';

export const Wallpaper = () => {
  const { wallpaper, currentTheme } = useThemeStore();
  const value = (wallpaper?.trim() || themes[currentTheme].wallpaper).trim();
  const background =
    value.startsWith('http://') || value.startsWith('https://') || value.startsWith('data:')
      ? `center / cover no-repeat url(${value})`
      : value.startsWith('url(')
        ? `center / cover no-repeat ${value}`
        : value;

  return (
    <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
      <div className="absolute inset-0" style={{ background }} />
      {currentTheme === 'retro' && <div className="absolute inset-0 bg-black/10 dark:bg-black/40" />}
    </div>
  );
};
