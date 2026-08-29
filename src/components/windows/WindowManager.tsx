import React, { Suspense, type ComponentType } from 'react';
import { useWindowStore } from '@/stores/windowStore';
import { useAppStore } from '@/stores/appStore';
import { Window } from './Window';

function AppWindowFallback() {
  return (
    <div className="flex h-full min-h-[200px] items-center justify-center p-6 text-sm text-muted-foreground">
      Loading app…
    </div>
  );
}

export const WindowManager = () => {
  const { windows } = useWindowStore();
  const { apps } = useAppStore();

  return (
    <div className="absolute inset-0 pointer-events-none z-30">
      {windows.map((window) => {
        const AppComp = apps[window.appId]?.component as ComponentType | undefined;
        if (!AppComp) return null;

        return (
            <div key={window.id} className="pointer-events-auto">
                <Window window={window}>
                    <Suspense fallback={<AppWindowFallback />}>
                      <AppComp />
                    </Suspense>
                </Window>
            </div>
        );
      })}
    </div>
  );
};