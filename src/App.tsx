import React, { useEffect } from 'react';
import { DesktopScreen } from '@/components/desktop/DesktopScreen';
import { VisitorGateScreen } from '@/components/auth/VisitorGateScreen';
import { useAppStore } from '@/stores/appStore';
import { useThemeStore } from '@/stores/themeStore';
import { useUserStore } from '@/stores/userStore';
import { initialApps } from '@/config/apps';

function App() {
  const { registerApp } = useAppStore();
  const { isDarkMode } = useThemeStore();
  const { visitorType } = useUserStore();

  useEffect(() => {
    initialApps.forEach((app) => registerApp(app));
  }, [registerApp]);

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  if (!visitorType) {
    return <VisitorGateScreen />;
  }

  return <DesktopScreen />;
}

export default App;
