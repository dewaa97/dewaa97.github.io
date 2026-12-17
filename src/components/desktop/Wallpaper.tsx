import { useEffect, useRef } from 'react';
import { useThemeStore, themes } from '@/stores/themeStore';

export const Wallpaper = () => {
  const { wallpaper, currentTheme } = useThemeStore();
  const layer = useRef<HTMLDivElement>(null);
  const value = (wallpaper?.trim() || themes[currentTheme].wallpaper).trim();
  const background =
    value.startsWith('http://') || value.startsWith('https://') || value.startsWith('data:')
      ? `center / cover no-repeat url(${value})`
      : value.startsWith('url(')
        ? `center / cover no-repeat ${value}`
        : value;
  const spatial = currentTheme === 'glassy';

  // Spatial design: the photo drifts slightly against the pointer so windows read as floating above it.
  useEffect(() => {
    if (!spatial || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let frame = 0;
    const onMove = (e: PointerEvent) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const x = (e.clientX / window.innerWidth - 0.5) * -18;
        const y = (e.clientY / window.innerHeight - 0.5) * -12;
        if (layer.current) layer.current.style.transform = `translate3d(${x}px, ${y}px, 0) scale(1.06)`;
      });
    };
    window.addEventListener('pointermove', onMove);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('pointermove', onMove);
    };
  }, [spatial]);

  return (
    <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
      <div
        ref={layer}
        className="absolute inset-0 transition-transform duration-700 ease-out"
        style={{ background, transform: spatial ? 'scale(1.06)' : undefined }}
      />
      {spatial && <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(5,10,40,.35),transparent_30%,transparent_70%,rgba(5,10,40,.45))]" />}
      {currentTheme === 'retro' && <div className="absolute inset-0 bg-black/10 dark:bg-black/40" />}
    </div>
  );
};
