import React, { useMemo, useState, useEffect } from 'react';
import { useWindowStore } from '@/stores/windowStore';
import { useAppStore } from '@/stores/appStore';
import { useThemeStore, themes } from '@/stores/themeStore';
import { Check, Monitor, LayoutGrid, Lock, Briefcase, Compass } from 'lucide-react';
import { cn } from '@/utils/cn';
import { useDesktopIconStore } from '@/stores/desktopIconStore';
import { useUserStore } from '@/stores/userStore';
import { useAdminStore } from '@/stores/adminStore';
import { initialApps } from '@/config/apps';
import { AdminLoginDialog } from '@/components/auth/AdminLoginDialog';
import { filterAppsForVisitor, getVisitorTypeLabel } from '@/lib/appVisibility';
import {
  RetroBrowserIcon,
  RetroExplorerIcon,
  RetroPortfolioIcon,
  RetroSettingsIcon,
  RetroPersonalIcon,
} from '@/components/icons/RetroLinealIcons';

export const TopBar = () => {
  const [time, setTime] = useState(new Date());
  const [isAdminLoginOpen, setIsAdminLoginOpen] = useState(false);
  const { windows, activeWindowId, focusWindow, minimizeWindow, closeAllWindows } = useWindowStore();
  const { apps } = useAppStore();
  const { currentTheme, isDarkMode, setTheme } = useThemeStore();
  const { visitorType, setVisitorType, clearVisitorType } = useUserStore();
  const { isAdmin, clearAdminSession } = useAdminStore();
  const { cleanUpIcons } = useDesktopIconStore();
  const [isWindowMenuOpen, setIsWindowMenuOpen] = useState(false);
  const [isIconMenuOpen, setIsIconMenuOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [retroMenuIndex, setRetroMenuIndex] = useState<Record<string, number>>({});

  const theme = themes[currentTheme];
  const isRetro = currentTheme === 'retro';
  const isGlassy = currentTheme === 'glassy';

  const getRetroIcon = (appId: string) => {
    switch (appId) {
      case 'browser':
        return RetroBrowserIcon;
      case 'portfolio':
        return RetroPortfolioIcon;
      case 'explorer':
        return RetroExplorerIcon;
      case 'settings':
        return RetroSettingsIcon;
      case 'personal':
        return RetroPersonalIcon;
      case 'articles':
      case 'myarticles':
      case 'readme':
      case 'web3':
        // These use PNG icons from retro-icons folder
        return null;
      default:
        return null;
    }
  };

  const getIconFileName = (appId: string) => {
    // Map app IDs to their icon file names
    const iconMap: Record<string, string> = {
      'myarticles': 'publish',
    };
    return iconMap[appId] || appId;
  };

  const retroMenuIconStyle = useMemo<React.CSSProperties>(() => {
    if (!isDarkMode) return {};
    return {
      filter:
        'drop-shadow(0 0 0 rgba(255,255,255,0.95)) drop-shadow(0 0 0 rgba(255,255,255,0.95))',
    };
  }, [isDarkMode]);

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const handleClickOutside = () => {
      setIsWindowMenuOpen(false);
      setIsIconMenuOpen(false);
      setIsUserMenuOpen(false);
    };
    if (isWindowMenuOpen || isIconMenuOpen || isUserMenuOpen) {
      window.addEventListener('click', handleClickOutside);
    }
    return () => window.removeEventListener('click', handleClickOutside);
  }, [isWindowMenuOpen, isIconMenuOpen, isUserMenuOpen]);

  const desktopApps = useMemo(() => {
    const allApps = Object.values(apps).length > 0 ? Object.values(apps) : initialApps;
    return filterAppsForVisitor(allApps, visitorType, isAdmin);
  }, [apps, visitorType, isAdmin]);

  const showDesktop = () => {
    windows.forEach((w) => minimizeWindow(w.id));
  };

  return (
    <div className={cn(
        "fixed top-0 left-0 right-0 h-8 flex items-center justify-between px-4 text-sm font-medium z-[100] select-none transition-all duration-300",
        theme.colors.topBarBg,
        theme.colors.topBarText,
        isRetro ? "font-[IBM_Plex_Sans] border-b border-[#d0c8b6]" : !isGlassy ? "border-b border-black/10" : ""
    )}>
      {/* Background gradient for visibility only in default theme */}

      
      <div className="flex items-center gap-4">
        <div className="relative">
          <div
            onClick={(e) => {
              e.stopPropagation();
              setIsWindowMenuOpen(false);
              setIsIconMenuOpen(false);
              setIsUserMenuOpen(!isUserMenuOpen);
            }}
            className={cn(
              'font-bold flex items-center gap-2 cursor-pointer px-2 py-0.5 rounded transition-colors',
              isUserMenuOpen && (isRetro ? "bg-[#d0c8b6]/30" : isGlassy ? "bg-white/10" : "bg-black/5"),
              isRetro ? "hover:bg-[#d0c8b6]/30" : isGlassy ? "hover:bg-white/10" : "hover:bg-black/5",
              false
            )}
          >
            <div className={cn('w-4 h-4 rounded-full shadow-sm', isRetro ? 'bg-[#2d2d2d]' : isGlassy ? 'bg-white' : 'bg-primary')} />
            dewaa97
          </div>

          {isUserMenuOpen && (
            <div className={cn(
              "absolute top-full left-0 mt-1 w-56 rounded-lg shadow-xl border p-1 overflow-hidden animate-in fade-in zoom-in-95 duration-100",
              isRetro 
                  ? "bg-[#fcfbf9] border-[#d0c8b6] text-[#2d2d2d] shadow-[4px_4px_0px_0px_rgba(0,0,0,0.1)]" 
                  : isGlassy
                      ? "bg-white/60 dark:bg-black/60 backdrop-blur-xl border-white/20 text-foreground"
                      : "bg-white dark:bg-zinc-800 border-border text-foreground"
            )}>
              <div className="px-2 py-1.5 text-xs font-semibold opacity-70 border-b border-border mb-1">
                Visitor Session
              </div>
              
              <div className="px-2 py-1.5 text-sm">
                Viewing as:{' '}
                <span className="font-semibold">
                  {visitorType ? getVisitorTypeLabel(visitorType) : 'Unknown'}
                </span>
              </div>

              {isAdmin && (
                <div className="px-2 py-1 text-xs text-success font-medium">
                  Owner session active
                </div>
              )}

              <div className={cn('my-1 border-t', isRetro ? 'border-[#d0c8b6]/60' : 'border-border')} />

              <button
                onClick={() => {
                  setVisitorType('recruiter');
                  setIsUserMenuOpen(false);
                }}
                className={cn(
                  'w-full text-left px-2 py-1.5 text-sm rounded-md flex items-center gap-2',
                  visitorType === 'recruiter'
                    ? 'bg-primary/10 text-primary font-medium'
                    : isRetro ? 'hover:bg-[#d0c8b6]/20' : 'hover:bg-muted'
                )}
              >
                <Briefcase size={14} />
                <span>Recruiter view</span>
              </button>

              <button
                onClick={() => {
                  setVisitorType('general');
                  setIsUserMenuOpen(false);
                }}
                className={cn(
                  'w-full text-left px-2 py-1.5 text-sm rounded-md flex items-center gap-2',
                  visitorType === 'general'
                    ? 'bg-primary/10 text-primary font-medium'
                    : isRetro ? 'hover:bg-[#d0c8b6]/20' : 'hover:bg-muted'
                )}
              >
                <Compass size={14} />
                <span>General visitor view</span>
              </button>

              <div className={cn('my-1 border-t', isRetro ? 'border-[#d0c8b6]/60' : 'border-border')} />

              {!isAdmin ? (
                <button
                  onClick={() => {
                    setIsAdminLoginOpen(true);
                    setIsUserMenuOpen(false);
                  }}
                  className={cn(
                    'w-full text-left px-2 py-1.5 text-sm rounded-md flex items-center gap-2 text-primary hover:bg-primary/10',
                    isRetro ? 'hover:bg-blue-50' : ''
                  )}
                >
                  <Lock size={14} />
                  <span>Owner login</span>
                </button>
              ) : (
                <button
                  onClick={() => {
                    clearAdminSession();
                    setIsUserMenuOpen(false);
                  }}
                  className={cn(
                    'w-full text-left px-2 py-1.5 text-sm rounded-md flex items-center justify-between text-destructive hover:bg-destructive/10',
                    isRetro ? 'hover:bg-red-50' : ''
                  )}
                >
                  <span>Owner logout</span>
                </button>
              )}

              <button
                onClick={() => {
                  clearVisitorType();
                  setIsUserMenuOpen(false);
                }}
                className={cn(
                  'w-full text-left px-2 py-1.5 text-sm rounded-md text-muted-foreground hover:bg-muted',
                  isRetro ? 'hover:bg-[#d0c8b6]/20' : ''
                )}
              >
                Change visitor type
              </button>
            </div>
          )}
        </div>
        
        <div className={cn(
            "flex items-center gap-4 text-sm",
            false
        )}>
            <div className="relative">
                <button 
                    className={cn(
                        "px-2 py-0.5 rounded cursor-pointer transition-colors flex items-center gap-1",
                        isWindowMenuOpen && (isRetro ? "bg-[#d0c8b6]/30" : isGlassy ? "bg-white/10" : "bg-black/5"),
                        isRetro ? "hover:bg-[#d0c8b6]/30" : isGlassy ? "hover:bg-white/10" : "hover:bg-black/5"
                    )}
                    onClick={(e) => {
                        e.stopPropagation();
                        setIsIconMenuOpen(false);
                        setIsWindowMenuOpen(!isWindowMenuOpen);
                    }}
                >
                    <Monitor size={14} />
                    <span className="hidden sm:inline">Window</span>
                </button>
                
                {/* Dropdown */}
                {isWindowMenuOpen && (
                    <div className={cn(
                        "absolute top-full left-0 mt-1 w-48 rounded-lg shadow-xl border p-1 overflow-hidden animate-in fade-in zoom-in-95 duration-100",
                        isRetro 
                            ? "bg-[#fcfbf9] border-[#d0c8b6] text-[#2d2d2d] shadow-[4px_4px_0px_0px_rgba(0,0,0,0.1)]" 
                            : isGlassy
                                ? "bg-white/60 dark:bg-black/60 backdrop-blur-xl border-white/20 text-foreground"
                                : "bg-white dark:bg-zinc-800 border-border text-foreground"
                    )}>
                        <div className="px-2 py-1.5 text-xs font-semibold opacity-70 border-b border-border mb-1">
                            Open Applications
                        </div>

                        <button
                          onClick={() => {
                            showDesktop();
                            setIsWindowMenuOpen(false);
                          }}
                          className={cn(
                            'w-full text-left px-2 py-1.5 text-sm rounded-md flex items-center justify-between group',
                            isRetro ? 'hover:bg-[#d0c8b6]/20' : 'hover:bg-muted'
                          )}
                        >
                          <span>Show Desktop</span>
                        </button>

                        <button
                          onClick={() => {
                            closeAllWindows();
                            setIsWindowMenuOpen(false);
                          }}
                          className={cn(
                            'w-full text-left px-2 py-1.5 text-sm rounded-md flex items-center justify-between group text-destructive hover:bg-destructive/10',
                            isRetro ? 'hover:bg-red-50' : ''
                          )}
                        >
                          <span>Close All Apps</span>
                        </button>

                        <div className={cn('my-1 border-t', isRetro ? 'border-[#d0c8b6]/60' : 'border-border')} />

                        {windows.length === 0 ? (
                            <div className="px-2 py-2 text-xs opacity-70 text-center">No apps open</div>
                        ) : (
                            windows.map(window => {
                                const app = apps[window.appId];
                                return (
                                    <button
                                        key={window.id}
                                        onClick={() => {
                                          focusWindow(window.id);
                                          setIsWindowMenuOpen(false);
                                        }}
                                        className={cn(
                                            "w-full text-left px-2 py-1.5 text-sm rounded-md flex items-center justify-between group",
                                            isRetro ? "hover:bg-[#d0c8b6]/20" : "hover:bg-muted",
                                            activeWindowId === window.id && (isRetro ? "bg-[#d0c8b6]/40 font-semibold" : "bg-primary/10 text-primary")
                                        )}
                                    >
                                        <div className="flex items-center gap-2">
                                            {app && (
                                              isRetro ? (() => {
                                                const idx = retroMenuIndex[window.appId] ?? 0;
                                                const sources = [
                                                  `/retro-icons/${getIconFileName(window.appId)}.png`,
                                                  `/retro-icons/${getIconFileName(window.appId)}.svg`,
                                                  `/retro-icons/${getIconFileName(window.appId)}.webp`,
                                                ];

                                                if (idx < sources.length) {
                                                  return (
                                                    <img
                                                      src={sources[idx]}
                                                      alt={window.title}
                                                      width={18}
                                                      height={18}
                                                      style={retroMenuIconStyle}
                                                      onError={() =>
                                                        setRetroMenuIndex((prev) => ({
                                                          ...prev,
                                                          [window.appId]: idx + 1,
                                                        }))
                                                      }
                                                    />
                                                  );
                                                }

                                                const Icon = getRetroIcon(window.appId);
                                                return Icon ? (
                                                  <Icon size={18} mode={isDarkMode ? 'dark' : 'light'} />
                                                ) : (
                                                  <app.icon size={16} className={cn(isDarkMode ? 'text-white' : 'text-[#111111]')} />
                                                );
                                              })() : (
                                                <app.icon size={14} />
                                              )
                                            )}
                                            <span className="truncate max-w-[120px]">{window.title}</span>
                                        </div>
                                        {activeWindowId === window.id && <Check size={12} />}
                                    </button>
                                );
                            })
                        )}
                    </div>
                )}
            </div>

            <div className="relative">
              <button
                className={cn(
                  'px-2 py-0.5 rounded cursor-pointer transition-colors flex items-center gap-1',
                  isIconMenuOpen && (isRetro ? 'bg-[#d0c8b6]/30' : 'bg-white/10'),
                  isRetro ? 'hover:bg-[#d0c8b6]/30' : 'hover:bg-white/10'
                )}
                onClick={(e) => {
                  e.stopPropagation();
                  setIsWindowMenuOpen(false);
                  setIsIconMenuOpen((v) => !v);
                }}
              >
                <LayoutGrid size={14} />
                <span className="hidden sm:inline">Icons</span>
              </button>

              {isIconMenuOpen && (
                <div
                  className={cn(
                    'absolute top-full left-0 mt-1 w-52 rounded-lg shadow-xl border p-1 overflow-hidden animate-in fade-in zoom-in-95 duration-100',
                    isRetro
                      ? 'bg-[#fcfbf9] border-[#d0c8b6] text-[#2d2d2d] shadow-[4px_4px_0px_0px_rgba(0,0,0,0.1)]'
                      : isGlassy
                        ? 'bg-white/60 dark:bg-black/60 backdrop-blur-xl border-white/20 text-foreground'
                        : 'bg-white dark:bg-zinc-800 border-border text-foreground'
                  )}
                >
                  <div className="px-2 py-1.5 text-xs font-semibold opacity-70 border-b border-border mb-1">
                    Desktop Icons
                  </div>
                  <button
                    className={cn(
                      'w-full text-left px-2 py-2 text-sm rounded-md',
                      isRetro ? 'hover:bg-[#d0c8b6]/20' : 'hover:bg-muted'
                    )}
                    onClick={() => {
                      cleanUpIcons(desktopApps.map((a) => a.id), {
                        width: window.innerWidth,
                        height: window.innerHeight,
                        topOffset: 32,
                      });
                      setIsIconMenuOpen(false);
                    }}
                  >
                    Clean Up Icons
                  </button>
                </div>
              )}
            </div>
        </div>
      </div>
      
      <div className={cn(
          "flex items-center gap-4",
          false
      )}>
        {/* Design switch: lets visitors compare the two looks. */}
        {!isRetro && (
          <div role="group" aria-label="Design" className={cn('flex rounded-full p-0.5 text-xs', isGlassy ? 'bg-white/15' : 'bg-black/5')}>
            {([['default', 'Ask'], ['glassy', 'Spatial']] as const).map(([id, label]) => (
              <button
                key={id}
                type="button"
                aria-pressed={currentTheme === id}
                onClick={() => setTheme(id)}
                className={cn(
                  'px-3 py-0.5 rounded-full transition-colors',
                  currentTheme === id ? (isGlassy ? 'bg-white text-[#14161c]' : 'bg-[#14161c] text-white') : 'opacity-80 hover:opacity-100'
                )}
              >
                {label}
              </button>
            ))}
          </div>
        )}
        {/* Active Window Title (Mac style) */}
        {activeWindowId && (
             <div className="hidden md:flex items-center gap-2 text-xs font-medium opacity-90">
                <Monitor size={12} />
                {windows.find(w => w.id === activeWindowId)?.title}
             </div>
        )}
        
        <div className="hidden sm:block">
          {time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </div>
      </div>

      <AdminLoginDialog
        isOpen={isAdminLoginOpen}
        onClose={() => setIsAdminLoginOpen(false)}
      />
    </div>
  );
};
