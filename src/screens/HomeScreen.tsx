import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import {
  Search,
  LayoutGrid,
  Sparkles,
  SlidersHorizontal,
  Layers,
  Plus,
  Check,
  ArrowDownUp,
  ChevronLeft,
  ChevronRight,
  Lock,
} from 'lucide-react';
import type {
  AppInfo,
  AppearanceSettings,
  DesktopItem,
  DesktopPage,
  FolderItem,
  GestureAction,
  GridSettings,
  LauncherPersistedState,
  OpticalGlassConfig,
  PageTransition,
  QuickTileId,
  WidgetKind,
  WidgetSize,
} from '../model/types';
import { useOptical } from '../optical/OpticalContext';
import { OpticalGlassSurface } from '../optical/OpticalGlassSurface';
import { AiOSWallpaper } from '../components/AiOSWallpaper';
import { AppIcon } from '../components/AppIcon';
import { FolderCard, FolderModal } from '../components/FolderCard';
import { WidgetCard } from '../components/WidgetCard';
import { LiquidDock } from '../components/LiquidDock';
import { AppContextMenu } from '../components/AppContextMenu';
import { AppInfoModal } from '../components/AppInfoModal';
import { AppLaunchOverlay } from '../components/AppLaunchOverlay';
import { WidgetPickerModal } from '../components/WidgetPickerModal';
import { AppLibraryScreen } from './AppLibraryScreen';
import { GlobalSearchSheet } from './GlobalSearchSheet';
import { QuickAccessPanel } from './QuickAccessPanel';
import { PageOverviewScreen } from './PageOverviewScreen';
import { SettingsStudio } from './SettingsStudio';

interface HomeScreenProps {
  apps: AppInfo[];
  state: LauncherPersistedState;
  isDark: boolean;
  onUpdateState: (updater: (prev: LauncherPersistedState) => LauncherPersistedState) => void;
  onExportBackup: () => void;
  onImportBackup: (rawJson: string) => { ok: boolean; message: string };
  onResetAll: () => void;
}

function getTransitionStyle(
  transition: PageTransition,
  dragOffsetPx: number,
  active: boolean
): React.CSSProperties {
  if (!active || transition === 'none') {
    return {
      transform: `translate3d(${dragOffsetPx}px, 0, 0)`,
    };
  }
  const progress = Math.max(-1, Math.min(1, dragOffsetPx / 340));
  const absP = Math.abs(progress);

  switch (transition) {
    case 'depth':
      return {
        transform: `translate3d(${dragOffsetPx * 0.85}px, 0, ${-absP * 110}px) scale(${1 - absP * 0.08})`,
        opacity: 1 - absP * 0.28,
      };
    case 'zoom':
      return {
        transform: `translate3d(${dragOffsetPx * 0.65}px, 0, 0) scale(${1 - absP * 0.16})`,
        opacity: 1 - absP * 0.22,
      };
    case 'fade':
      return {
        transform: `translate3d(${dragOffsetPx * 0.45}px, 0, 0)`,
        opacity: Math.max(0.25, 1 - absP * 0.72),
      };
    case 'cube':
      return {
        transform: `translate3d(${dragOffsetPx * 0.8}px, 0, 0) rotateY(${progress * 28}deg)`,
        transformOrigin: progress < 0 ? 'right center' : 'left center',
      };
    case 'flip':
      return {
        transform: `rotateY(${progress * 38}deg) scale(${1 - absP * 0.08})`,
        opacity: 1 - absP * 0.35,
      };
    case 'roll':
      return {
        transform: `translate3d(${dragOffsetPx * 0.82}px, ${absP * 18}px, 0) rotateZ(${progress * 6}deg)`,
      };
    default:
      return {};
  }
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  apps,
  state,
  isDark,
  onUpdateState,
  onExportBackup,
  onImportBackup,
  onResetAll,
}) => {
  const { pushImpulse } = useOptical();
  const [now, setNow] = useState(() => new Date());
  const [currentPage, setCurrentPage] = useState(0);
  const [isEditing, setIsEditing] = useState(false);

  // Overlays & sheets
  const [showLibrary, setShowLibrary] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [showQuickPanel, setShowQuickPanel] = useState(false);
  const [showOverview, setShowOverview] = useState(false);
  const [showWidgetPicker, setShowWidgetPicker] = useState(false);
  const [studioTab, setStudioTab] = useState<'optical' | 'appearance' | 'grid' | 'motion' | 'backup' | null>(null);

  const [libraryQuery, setLibraryQuery] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPackage, setSelectedPackage] = useState<string | null>(null);
  const [openFolderId, setOpenFolderId] = useState<string | null>(null);
  const [infoPackage, setInfoPackage] = useState<string | null>(null);
  const [launchedPackage, setLaunchedPackage] = useState<string | null>(null);
  const [removingId, setRemovingId] = useState<string | null>(null);
  const [draggedItemId, setDraggedItemId] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // Live gesture tracking for horizontal page transitions & vertical drawer gestures
  const gestureStartRef = useRef<{ x: number; y: number; t: number } | null>(null);
  const [dragOffsetX, setDragOffsetX] = useState(0);
  const [dragOffsetY, setDragOffsetY] = useState(0);
  const emptyPressTimerRef = useRef<number | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => {
      setToastMsg((cur) => (cur === msg ? null : cur));
    }, 2200);
  }, []);

  // Clock ticker
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  // Keep current page clamped when pages are deleted
  useEffect(() => {
    if (currentPage >= state.pages.length) {
      setCurrentPage(Math.max(0, state.pages.length - 1));
    }
  }, [currentPage, state.pages.length]);

  const appMap = useMemo(() => {
    const map = new Map<string, AppInfo>();
    for (const app of apps) map.set(app.packageName, app);
    return map;
  }, [apps]);

  const hiddenSet = useMemo(() => new Set(state.hiddenPackages), [state.hiddenPackages]);
  const dockSet = useMemo(() => new Set(state.dockPackages), [state.dockPackages]);

  const dockApps = useMemo(
    () =>
      state.dockPackages
        .slice(0, state.grid.dockMaxSlots)
        .map((pkg) => appMap.get(pkg))
        .filter((a): a is AppInfo => Boolean(a)),
    [state.dockPackages, state.grid.dockMaxSlots, appMap]
  );

  const quickApps = useMemo(
    () => apps.filter((a) => !dockSet.has(a.packageName)).slice(0, 4),
    [apps, dockSet]
  );

  const activePage: DesktopPage = state.pages[currentPage] ?? {
    id: 'page-fallback',
    title: 'Inicio',
    items: [],
  };

  const openFolder = useMemo(() => {
    if (!openFolderId) return null;
    for (const page of state.pages) {
      const found = page.items.find((i) => i.type === 'folder' && i.id === openFolderId);
      if (found && found.type === 'folder') return found;
    }
    return null;
  }, [openFolderId, state.pages]);

  const selectedApp = selectedPackage ? appMap.get(selectedPackage) ?? null : null;
  const infoApp = infoPackage ? appMap.get(infoPackage) ?? null : null;
  const launchedApp = launchedPackage ? appMap.get(launchedPackage) ?? null : null;

  const selectedIdxOnPage = selectedApp
    ? activePage.items.findIndex(
        (item) => item.type === 'app' && item.packageName === selectedApp.packageName
      )
    : -1;

  const runGestureAction = useCallback(
    (action: GestureAction) => {
      if (action === 'library') setShowLibrary(true);
      else if (action === 'search') setShowSearch(true);
      else if (action === 'quick-panel') setShowQuickPanel(true);
      else if (action === 'overview') setShowOverview(true);
    },
    []
  );

  const handleLaunchApp = useCallback(
    (pkg: string) => {
      if (isEditing) return;
      if (showSearch && state.appearance.saveSearchHistory && searchQuery.trim().length > 0) {
        const term = searchQuery.trim();
        onUpdateState((prev) => ({
          ...prev,
          searchHistory: [term, ...prev.searchHistory.filter((h) => h !== term)].slice(0, 8),
        }));
      }
      setLaunchedPackage(pkg);
    },
    [isEditing, showSearch, state.appearance.saveSearchHistory, searchQuery, onUpdateState]
  );

  // Move item inside current page
  const moveItemIndex = useCallback(
    (fromIndex: number, toIndex: number) => {
      if (state.grid.lockLayout) {
        showToast('Distribución bloqueada');
        return;
      }
      onUpdateState((prev) => {
        const pages = prev.pages.map((p, idx) => {
          if (idx !== currentPage) return p;
          if (fromIndex < 0 || toIndex < 0 || fromIndex >= p.items.length || toIndex >= p.items.length) {
            return p;
          }
          const nextItems = [...p.items];
          const [moved] = nextItems.splice(fromIndex, 1);
          nextItems.splice(toIndex, 0, moved);
          return { ...p, items: nextItems };
        });
        return { ...prev, pages };
      });
    },
    [currentPage, onUpdateState, state.grid.lockLayout, showToast]
  );

  // Remove desktop item with animated effect
  const removeItemWithEffect = useCallback(
    (itemId: string) => {
      if (state.grid.lockLayout) {
        showToast('Distribución bloqueada');
        return;
      }
      setRemovingId(itemId);
      window.setTimeout(() => {
        onUpdateState((prev) => ({
          ...prev,
          pages: prev.pages.map((p, idx) =>
            idx === currentPage
              ? { ...p, items: p.items.filter((item) => item.id !== itemId) }
              : p
          ),
        }));
        setRemovingId(null);
      }, 360);
    },
    [currentPage, onUpdateState, state.grid.lockLayout, showToast]
  );

  // Toggle dock membership
  const toggleDockApp = useCallback(
    (pkg: string) => {
      onUpdateState((prev) => {
        if (prev.dockPackages.includes(pkg)) {
          const nextDock = prev.dockPackages.filter((p) => p !== pkg);
          // Return app to current page if not already placed anywhere
          const placed = prev.pages.some((pg) =>
            pg.items.some((i) => i.type === 'app' && i.packageName === pkg)
          );
          const pages = placed
            ? prev.pages
            : prev.pages.map((pg, idx) =>
                idx === currentPage
                  ? { ...pg, items: [...pg.items, { type: 'app' as const, id: pkg, packageName: pkg }] }
                  : pg
              );
          return { ...prev, dockPackages: nextDock, pages };
        }

        if (prev.dockPackages.length >= prev.grid.dockMaxSlots) {
          showToast(`El dock permite hasta ${prev.grid.dockMaxSlots} apps`);
          return prev;
        }
        return {
          ...prev,
          dockPackages: [...prev.dockPackages, pkg],
          hiddenPackages: prev.hiddenPackages.filter((p) => p !== pkg),
          pages: prev.pages.map((pg) => ({
            ...pg,
            items: pg.items.filter((i) => !(i.type === 'app' && i.packageName === pkg)),
          })),
        };
      });
      setSelectedPackage(null);
    },
    [currentPage, onUpdateState, showToast]
  );

  const toggleHideApp = useCallback(
    (pkg: string) => {
      onUpdateState((prev) => {
        const isHidden = prev.hiddenPackages.includes(pkg);
        if (isHidden) {
          const pages = prev.pages.map((pg, idx) =>
            idx === currentPage
              ? { ...pg, items: [...pg.items, { type: 'app' as const, id: pkg, packageName: pkg }] }
              : pg
          );
          return {
            ...prev,
            hiddenPackages: prev.hiddenPackages.filter((p) => p !== pkg),
            pages,
          };
        }
        return {
          ...prev,
          hiddenPackages: [...prev.hiddenPackages, pkg],
          dockPackages: prev.dockPackages.filter((p) => p !== pkg),
          pages: prev.pages.map((pg) => ({
            ...pg,
            items: pg.items.filter((i) => !(i.type === 'app' && i.packageName === pkg)),
          })),
        };
      });
      setSelectedPackage(null);
    },
    [currentPage, onUpdateState]
  );

  const handleGroupInFolder = useCallback(
    (pkg: string) => {
      onUpdateState((prev) => {
        const pages = prev.pages.map((pg, idx) => {
          if (idx !== currentPage) return pg;
          const existingFolder = pg.items.find((i): i is FolderItem => i.type === 'folder');
          const withoutApp = pg.items.filter(
            (i) => !(i.type === 'app' && i.packageName === pkg)
          );
          if (existingFolder) {
            return {
              ...pg,
              items: withoutApp.map((i) =>
                i.type === 'folder' && i.id === existingFolder.id
                  ? {
                      ...i,
                      packages: i.packages.includes(pkg) ? i.packages : [...i.packages, pkg],
                    }
                  : i
              ),
            };
          }
          const newFolder: FolderItem = {
            type: 'folder',
            id: `folder-${Date.now()}`,
            name: 'Carpeta',
            packages: [pkg],
          };
          return { ...pg, items: [...withoutApp, newFolder] };
        });
        return {
          ...prev,
          dockPackages: prev.dockPackages.filter((p) => p !== pkg),
          pages,
        };
      });
      setSelectedPackage(null);
      showToast('App agrupada en carpeta');
    },
    [currentPage, onUpdateState, showToast]
  );

  const handleAddWidget = useCallback(
    (kind: WidgetKind, size: WidgetSize) => {
      onUpdateState((prev) => ({
        ...prev,
        pages: prev.pages.map((pg, idx) =>
          idx === currentPage
            ? {
                ...pg,
                items: [
                  { type: 'widget', id: `widget-${kind}-${Date.now()}`, kind, size },
                  ...pg.items,
                ],
              }
            : pg
        ),
      }));
      showToast('Widget añadido');
    },
    [currentPage, onUpdateState, showToast]
  );

  const handleCycleWidgetSize = useCallback(
    (widgetId: string) => {
      const order: WidgetSize[] = ['small', 'medium', 'large'];
      onUpdateState((prev) => ({
        ...prev,
        pages: prev.pages.map((pg, idx) =>
          idx === currentPage
            ? {
                ...pg,
                items: pg.items.map((item) => {
                  if (item.type !== 'widget' || item.id !== widgetId) return item;
                  const nextSize = order[(order.indexOf(item.size) + 1) % order.length];
                  return { ...item, size: nextSize };
                }),
              }
            : pg
        ),
      }));
    },
    [currentPage, onUpdateState]
  );

  const handleAutoArrange = useCallback(() => {
    onUpdateState((prev) => ({
      ...prev,
      pages: prev.pages.map((pg, idx) => {
        if (idx !== currentPage) return pg;
        const widgets = pg.items.filter((i) => i.type === 'widget');
        const folders = pg.items.filter((i) => i.type === 'folder');
        const appItems = pg.items
          .filter((i): i is Extract<DesktopItem, { type: 'app' }> => i.type === 'app')
          .sort((a, b) => {
            const nameA = appMap.get(a.packageName)?.name ?? '';
            const nameB = appMap.get(b.packageName)?.name ?? '';
            return nameA.localeCompare(nameB, 'es');
          });
        return { ...pg, items: [...widgets, ...folders, ...appItems] };
      }),
    }));
    showToast('Escritorio ordenado');
  }, [currentPage, onUpdateState, appMap, showToast]);

  const handleQuickAction = useCallback(
    (id: QuickTileId) => {
      switch (id) {
        case 'theme':
          onUpdateState((prev) => ({
            ...prev,
            appearance: {
              ...prev.appearance,
              themeMode: isDark ? 'light' : 'dark',
            },
          }));
          break;
        case 'optical-studio':
          setStudioTab('optical');
          break;
        case 'settings':
          setStudioTab('appearance');
          break;
        case 'search':
          setShowSearch(true);
          break;
        case 'library':
          setShowLibrary(true);
          break;
        case 'edit':
          if (state.grid.lockLayout) showToast('Desbloquea la distribución primero');
          else setIsEditing(true);
          break;
        case 'overview':
          setShowOverview(true);
          break;
        case 'lock-layout':
          onUpdateState((prev) => {
            const nextLocked = !prev.grid.lockLayout;
            if (nextLocked) setIsEditing(false);
            showToast(nextLocked ? 'Distribución bloqueada' : 'Distribución desbloqueada');
            return { ...prev, grid: { ...prev.grid, lockLayout: nextLocked } };
          });
          break;
        case 'auto-arrange':
          handleAutoArrange();
          break;
        case 'fullscreen':
          if (document.fullscreenElement) {
            document.exitFullscreen().catch(() => {});
          } else {
            document.documentElement.requestFullscreen?.().catch(() => {});
          }
          break;
        case 'backup':
          onExportBackup();
          showToast('Respaldo JSON exportado');
          break;
        case 'clear-history':
          onUpdateState((prev) => ({ ...prev, searchHistory: [] }));
          showToast('Historial borrado');
          break;
      }
    },
    [handleAutoArrange, isDark, onExportBackup, onUpdateState, showToast, state.grid.lockLayout]
  );

  // Unified gesture handling on desktop canvas (horizontal page swipe + vertical drawer gestures + empty long-press)
  const handleCanvasPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button, input, select')) return;
    gestureStartRef.current = { x: e.clientX, y: e.clientY, t: performance.now() };
    if (!isEditing && !state.grid.lockLayout) {
      emptyPressTimerRef.current = window.setTimeout(() => {
        setIsEditing(true);
        emptyPressTimerRef.current = null;
      }, 580);
    }
  };

  const handleCanvasPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const start = gestureStartRef.current;
    if (!start) return;
    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;

    if (Math.hypot(dx, dy) > 10 && emptyPressTimerRef.current !== null) {
      window.clearTimeout(emptyPressTimerRef.current);
      emptyPressTimerRef.current = null;
    }

    pushImpulse(dx * 0.14, dy * 0.14);

    if (Math.abs(dx) > Math.abs(dy)) {
      setDragOffsetX(dx);
      setDragOffsetY(0);
    } else if (!isEditing) {
      setDragOffsetY(dy);
      setDragOffsetX(0);
    }
  };

  const handleCanvasPointerUp = () => {
    if (emptyPressTimerRef.current !== null) {
      window.clearTimeout(emptyPressTimerRef.current);
      emptyPressTimerRef.current = null;
    }

    const absX = Math.abs(dragOffsetX);
    const absY = Math.abs(dragOffsetY);

    if (absX > 64 && absX > absY) {
      if (dragOffsetX < 0 && currentPage < state.pages.length - 1) {
        setCurrentPage((p) => p + 1);
      } else if (dragOffsetX > 0 && currentPage > 0) {
        setCurrentPage((p) => p - 1);
      }
    } else if (!isEditing && absY > 74 && absY > absX) {
      if (dragOffsetY < 0) runGestureAction(state.appearance.swipeUpAction);
      else runGestureAction(state.appearance.swipeDownAction);
    }

    gestureStartRef.current = null;
    setDragOffsetX(0);
    setDragOffsetY(0);
  };

  const homeColsClass =
    state.grid.homeColumns === 5 ? 'grid-cols-5' : 'grid-cols-4';

  const swipeTransformStyle = getTransitionStyle(
    state.appearance.pageTransition,
    dragOffsetX,
    dragOffsetX !== 0
  );

  return (
    <div className="relative w-full h-full overflow-hidden text-[#1F2033] dark:text-[#F4F4FF]">
      <AiOSWallpaper
        wallpaperId={state.appearance.wallpaperId}
        customWallpaperDataUrl={state.appearance.customWallpaperDataUrl}
        isDark={isDark}
      />

      {/* Main Workspace */}
      <main
        className="relative z-10 w-full max-w-[500px] mx-auto h-full flex flex-col px-4 sm:px-5 pt-3.5 pb-3"
        onPointerDown={handleCanvasPointerDown}
        onPointerMove={handleCanvasPointerMove}
        onPointerUp={handleCanvasPointerUp}
        onPointerCancel={handleCanvasPointerUp}
      >
        {/* Top Ambient Controls / Edit Mode Toolbar */}
        <header className="w-full flex items-center justify-between gap-2 pb-3 shrink-0 min-h-[46px]">
          {isEditing ? (
            <>
              <div className="flex items-center gap-1.5 overflow-x-auto aios-scroll">
                <button
                  type="button"
                  onClick={() => setShowWidgetPicker(true)}
                  className="h-9 px-3 rounded-full bg-white/75 dark:bg-[#23263A]/82 backdrop-blur-md text-xs font-semibold inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                >
                  <Plus className="w-3.5 h-3.5 text-[#7779E8]" /> Widgets
                </button>
                <button
                  type="button"
                  onClick={() => setShowOverview(true)}
                  className="h-9 px-3 rounded-full bg-white/75 dark:bg-[#23263A]/82 backdrop-blur-md text-xs font-semibold inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                >
                  <Layers className="w-3.5 h-3.5 text-[#7779E8]" /> Páginas
                </button>
                <button
                  type="button"
                  onClick={handleAutoArrange}
                  className="h-9 px-3 rounded-full bg-white/75 dark:bg-[#23263A]/82 backdrop-blur-md text-xs font-semibold inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                >
                  <ArrowDownUp className="w-3.5 h-3.5 text-[#7779E8]" /> Ordenar
                </button>
              </div>
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="h-9 px-4 rounded-full bg-[#7779E8] text-white text-xs font-semibold inline-flex items-center gap-1 cursor-pointer shrink-0 whitespace-nowrap"
              >
                <Check className="w-3.5 h-3.5" /> Listo
              </button>
            </>
          ) : (
            <>
              <span className="text-sm font-semibold tracking-tight opacity-85 inline-flex items-center gap-1.5 whitespace-nowrap">
                AiOS
                {state.grid.lockLayout && (
                  <Lock className="w-3 h-3 opacity-60" aria-label="Distribución bloqueada" />
                )}
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setShowQuickPanel(true)}
                  aria-label="Abrir accesos rápidos"
                  title="Accesos rápidos"
                  className="w-9 h-9 rounded-full bg-white/38 dark:bg-white/12 backdrop-blur-md border border-white/45 dark:border-white/14 flex items-center justify-center hover:bg-white/60 dark:hover:bg-white/20 transition-colors cursor-pointer"
                >
                  <SlidersHorizontal className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setStudioTab('optical')}
                  aria-label="Abrir estudio óptico y ajustes"
                  title="Óptica y ajustes"
                  className="w-9 h-9 rounded-full bg-white/38 dark:bg-white/12 backdrop-blur-md border border-white/45 dark:border-white/14 flex items-center justify-center hover:bg-white/60 dark:hover:bg-white/20 transition-colors cursor-pointer"
                >
                  <Sparkles className="w-4 h-4 text-[#7779E8] dark:text-[#A5A4FF]" />
                </button>
              </div>
            </>
          )}
        </header>

        {/* Paged Desktop Area */}
        <div className="flex-1 min-h-0 overflow-hidden aios-perspective">
          <div
            className="w-full h-full overflow-y-auto aios-scroll px-1 pt-1 pb-3 will-change-transform transition-transform duration-200 ease-out"
            style={{
              ...swipeTransformStyle,
              transform: `${swipeTransformStyle.transform ?? ''} translateY(${Math.max(
                -40,
                Math.min(40, dragOffsetY * 0.25)
              )}px)`,
            }}
          >
            {activePage.items.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center gap-3">
                <p className="text-sm font-medium opacity-75">Tu escritorio está vacío</p>
                <button
                  type="button"
                  onClick={() => setShowWidgetPicker(true)}
                  className="px-4 py-2 rounded-full bg-[#7779E8] text-white text-xs font-semibold cursor-pointer"
                >
                  Añadir widget
                </button>
              </div>
            ) : (
              <div
                className={`grid ${homeColsClass} items-start`}
                style={{
                  columnGap: `${state.grid.spacingX}px`,
                  rowGap: `${state.grid.spacingY}px`,
                }}
              >
                {activePage.items.map((item, idx) => {
                  if (item.type === 'widget') {
                    return (
                      <WidgetCard
                        key={item.id}
                        widget={item}
                        now={now}
                        quickApps={quickApps}
                        iconStyle={state.appearance.iconStyle}
                        tintHue={state.appearance.tintHue}
                        tintSaturation={state.appearance.tintSaturation}
                        isEditing={isEditing}
                        onLaunchApp={handleLaunchApp}
                        onCycleSize={() => handleCycleWidgetSize(item.id)}
                        onRemove={() => removeItemWithEffect(item.id)}
                      />
                    );
                  }

                  if (item.type === 'folder') {
                    return (
                      <FolderCard
                        key={item.id}
                        folder={item}
                        appMap={appMap}
                        scale={state.grid.iconScale}
                        showLabel={state.grid.showLabels}
                        iconStyle={state.appearance.iconStyle}
                        tintHue={state.appearance.tintHue}
                        tintSaturation={state.appearance.tintSaturation}
                        labelColorClass="text-[#1F2033] dark:text-white"
                        isEditing={isEditing}
                        onOpen={() => setOpenFolderId(item.id)}
                        onRemoveFolder={() => {
                          onUpdateState((prev) => ({
                            ...prev,
                            pages: prev.pages.map((pg, pIdx) => {
                              if (pIdx !== currentPage) return pg;
                              const restored: DesktopItem[] = item.packages.map((pkg) => ({
                                type: 'app',
                                id: pkg,
                                packageName: pkg,
                              }));
                              return {
                                ...pg,
                                items: [...pg.items.filter((x) => x.id !== item.id), ...restored],
                              };
                            }),
                          }));
                        }}
                      />
                    );
                  }

                  const app = appMap.get(item.packageName);
                  if (!app || hiddenSet.has(app.packageName)) return null;

                  return (
                    <AppIcon
                      key={item.id}
                      app={app}
                      onClick={() => handleLaunchApp(app.packageName)}
                      onLongClick={() => setSelectedPackage(app.packageName)}
                      showLabel={state.grid.showLabels}
                      size="home"
                      scale={state.grid.iconScale}
                      iconStyle={state.appearance.iconStyle}
                      tintHue={state.appearance.tintHue}
                      tintSaturation={state.appearance.tintSaturation}
                      labelColorClass="text-[#1F2033] dark:text-white"
                      isEditing={isEditing}
                      jiggleAlt={idx % 2 === 1}
                      isRemoving={removingId === item.id}
                      removalEffect={state.appearance.removalEffect}
                      onRemove={() => removeItemWithEffect(item.id)}
                      draggable={!state.grid.lockLayout}
                      onDragStart={() => setDraggedItemId(item.id)}
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={(e) => {
                        e.preventDefault();
                        if (!draggedItemId || draggedItemId === item.id) return;
                        const fromIdx = activePage.items.findIndex((x) => x.id === draggedItemId);
                        if (fromIdx >= 0) moveItemIndex(fromIdx, idx);
                        setDraggedItemId(null);
                      }}
                    />
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Bottom Dock Zone: Search Trigger + Page Dots + Optical Glass Dock */}
        <div className="shrink-0 flex flex-col items-center gap-2.5 pt-2">
          <div className="flex items-center justify-center gap-2">
            {state.pages.length > 1 && (
              <div className="flex items-center gap-1" role="navigation" aria-label="Páginas">
                <button
                  type="button"
                  onClick={() => setCurrentPage((p) => Math.max(0, p - 1))}
                  disabled={currentPage === 0}
                  aria-label="Página anterior"
                  className="w-6 h-6 rounded-full flex items-center justify-center opacity-60 hover:opacity-100 disabled:opacity-25 cursor-pointer"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
                <div className="flex items-center gap-1.5">
                  {state.pages.map((p, idx) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setCurrentPage(idx)}
                      aria-label={`Ir a ${p.title}`}
                      className={`h-1.5 rounded-full transition-all cursor-pointer ${
                        idx === currentPage
                          ? 'w-5 bg-[#1F2033] dark:bg-white'
                          : 'w-1.5 bg-[#1F2033]/30 dark:bg-white/38 hover:opacity-80'
                      }`}
                    />
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => setCurrentPage((p) => Math.min(state.pages.length - 1, p + 1))}
                  disabled={currentPage === state.pages.length - 1}
                  aria-label="Página siguiente"
                  className="w-6 h-6 rounded-full flex items-center justify-center opacity-60 hover:opacity-100 disabled:opacity-25 cursor-pointer"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {state.grid.showSearchButton && (
              <button
                type="button"
                onClick={() => setShowSearch(true)}
                className="inline-flex items-center gap-1.5 px-3.5 h-7 rounded-full bg-white/44 dark:bg-white/14 backdrop-blur-md border border-white/50 dark:border-white/18 text-[11px] font-medium hover:bg-white/68 dark:hover:bg-white/24 transition-colors cursor-pointer"
              >
                <Search className="w-3 h-3 opacity-75" />
                <span>Buscar</span>
              </button>
            )}
          </div>

          <LiquidDock
            apps={dockApps}
            maxSlots={state.grid.dockMaxSlots}
            iconStyle={state.appearance.iconStyle}
            tintHue={state.appearance.tintHue}
            tintSaturation={state.appearance.tintSaturation}
            isEditing={isEditing}
            onLaunch={handleLaunchApp}
            onLongClick={(pkg) => setSelectedPackage(pkg)}
            onRemoveFromDock={toggleDockApp}
          />

          {state.grid.showLibraryButton && (
            <button
              type="button"
              onClick={() => setShowLibrary(true)}
              aria-label="Biblioteca de aplicaciones"
              title="Abrir biblioteca"
              className="w-10 h-7 rounded-full flex items-center justify-center opacity-65 hover:opacity-100 hover:bg-white/30 dark:hover:bg-white/10 transition-all cursor-pointer"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
          )}
        </div>
      </main>

      {/* Subtle Transient Toast */}
      {toastMsg && (
        <div className="fixed bottom-28 left-1/2 -translate-x-1/2 z-50 pointer-events-none animate-aios-fade">
          <OpticalGlassSurface
            radiusClass="rounded-full"
            tintStrength="strong"
            className="px-4 py-2 text-xs font-medium"
          >
            {toastMsg}
          </OpticalGlassSurface>
        </div>
      )}

      {/* Full Screens & Modals */}
      {showLibrary && (
        <AppLibraryScreen
          apps={apps}
          hiddenPackages={hiddenSet}
          query={libraryQuery}
          columns={state.grid.libraryColumns}
          sort={state.appearance.librarySort}
          showHidden={state.appearance.showHiddenInLibrary}
          iconStyle={state.appearance.iconStyle}
          tintHue={state.appearance.tintHue}
          tintSaturation={state.appearance.tintSaturation}
          iconScale={state.grid.iconScale}
          onQueryChange={setLibraryQuery}
          onSortChange={(librarySort) =>
            onUpdateState((prev) => ({
              ...prev,
              appearance: { ...prev.appearance, librarySort },
            }))
          }
          onToggleShowHidden={() =>
            onUpdateState((prev) => ({
              ...prev,
              appearance: {
                ...prev.appearance,
                showHiddenInLibrary: !prev.appearance.showHiddenInLibrary,
              },
            }))
          }
          onOpenSettings={() => {
            setShowLibrary(false);
            setStudioTab('optical');
          }}
          onLaunchApp={handleLaunchApp}
          onLongClick={(pkg) => setSelectedPackage(pkg)}
          onClose={() => {
            setShowLibrary(false);
            setLibraryQuery('');
          }}
        />
      )}

      {showSearch && (
        <GlobalSearchSheet
          apps={apps}
          query={searchQuery}
          history={state.searchHistory}
          saveHistory={state.appearance.saveSearchHistory}
          iconStyle={state.appearance.iconStyle}
          tintHue={state.appearance.tintHue}
          tintSaturation={state.appearance.tintSaturation}
          onQueryChange={setSearchQuery}
          onLaunchApp={handleLaunchApp}
          onClearHistory={() => onUpdateState((prev) => ({ ...prev, searchHistory: [] }))}
          onClose={() => {
            setShowSearch(false);
            setSearchQuery('');
          }}
        />
      )}

      {showQuickPanel && (
        <QuickAccessPanel
          tiles={state.quickTiles}
          isDark={isDark}
          lockLayout={state.grid.lockLayout}
          onUpdateTiles={(quickTiles) => onUpdateState((prev) => ({ ...prev, quickTiles }))}
          onExecute={handleQuickAction}
          onClose={() => setShowQuickPanel(false)}
        />
      )}

      {showOverview && (
        <PageOverviewScreen
          pages={state.pages}
          currentPage={currentPage}
          appMap={appMap}
          iconStyle={state.appearance.iconStyle}
          tintHue={state.appearance.tintHue}
          tintSaturation={state.appearance.tintSaturation}
          onSelectPage={setCurrentPage}
          onAddPage={() =>
            onUpdateState((prev) => ({
              ...prev,
              pages: [
                ...prev.pages,
                {
                  id: `page-${Date.now()}`,
                  title: `Página ${prev.pages.length + 1}`,
                  items: [],
                },
              ],
            }))
          }
          onDeletePage={(idx) =>
            onUpdateState((prev) => {
              if (prev.pages.length <= 1) return prev;
              const target = prev.pages[idx];
              const remaining = prev.pages.filter((_, i) => i !== idx);
              // Safely migrate any items from deleted page to page 0
              if (target.items.length > 0) {
                remaining[0] = {
                  ...remaining[0],
                  items: [...remaining[0].items, ...target.items],
                };
              }
              return { ...prev, pages: remaining };
            })
          }
          onMovePage={(idx, delta) =>
            onUpdateState((prev) => {
              const target = idx + delta;
              if (target < 0 || target >= prev.pages.length) return prev;
              const next = [...prev.pages];
              const [moved] = next.splice(idx, 1);
              next.splice(target, 0, moved);
              return { ...prev, pages: next };
            })
          }
          onClose={() => setShowOverview(false)}
        />
      )}

      {showWidgetPicker && (
        <WidgetPickerModal
          onAddWidget={handleAddWidget}
          onClose={() => setShowWidgetPicker(false)}
        />
      )}

      {studioTab && (
        <SettingsStudio
          initialTab={studioTab}
          optical={state.optical}
          grid={state.grid}
          appearance={state.appearance}
          onChangeOptical={(optical: OpticalGlassConfig) =>
            onUpdateState((prev) => ({ ...prev, optical }))
          }
          onChangeGrid={(grid: GridSettings) =>
            onUpdateState((prev) => ({ ...prev, grid }))
          }
          onChangeAppearance={(appearance: AppearanceSettings) =>
            onUpdateState((prev) => ({ ...prev, appearance }))
          }
          onExportBackup={onExportBackup}
          onImportBackup={onImportBackup}
          onClearHistory={() => onUpdateState((prev) => ({ ...prev, searchHistory: [] }))}
          onResetAll={onResetAll}
          onClose={() => setStudioTab(null)}
        />
      )}

      {openFolder && (
        <FolderModal
          folder={openFolder}
          appMap={appMap}
          iconStyle={state.appearance.iconStyle}
          tintHue={state.appearance.tintHue}
          tintSaturation={state.appearance.tintSaturation}
          onClose={() => setOpenFolderId(null)}
          onRename={(name) =>
            onUpdateState((prev) => ({
              ...prev,
              pages: prev.pages.map((pg) => ({
                ...pg,
                items: pg.items.map((item) =>
                  item.type === 'folder' && item.id === openFolder.id
                    ? { ...item, name }
                    : item
                ),
              })),
            }))
          }
          onLaunchApp={handleLaunchApp}
          onRemoveAppFromFolder={(pkg) =>
            onUpdateState((prev) => ({
              ...prev,
              pages: prev.pages.map((pg) => {
                if (!pg.items.some((i) => i.type === 'folder' && i.id === openFolder.id)) return pg;
                return {
                  ...pg,
                  items: [
                    ...pg.items.map((i) =>
                      i.type === 'folder' && i.id === openFolder.id
                        ? { ...i, packages: i.packages.filter((p) => p !== pkg) }
                        : i
                    ),
                    { type: 'app', id: pkg, packageName: pkg },
                  ],
                };
              }),
            }))
          }
          onDissolve={() => {
            onUpdateState((prev) => ({
              ...prev,
              pages: prev.pages.map((pg) => {
                if (!pg.items.some((i) => i.type === 'folder' && i.id === openFolder.id)) return pg;
                const restored: DesktopItem[] = openFolder.packages.map((pkg) => ({
                  type: 'app',
                  id: pkg,
                  packageName: pkg,
                }));
                return {
                  ...pg,
                  items: [...pg.items.filter((i) => i.id !== openFolder.id), ...restored],
                };
              }),
            }));
            setOpenFolderId(null);
          }}
        />
      )}

      {selectedApp && (
        <AppContextMenu
          app={selectedApp}
          isInDock={dockSet.has(selectedApp.packageName)}
          isHidden={hiddenSet.has(selectedApp.packageName)}
          canMoveBackward={selectedIdxOnPage > 0}
          canMoveForward={
            selectedIdxOnPage >= 0 && selectedIdxOnPage < activePage.items.length - 1
          }
          canAddToDock={state.dockPackages.length < state.grid.dockMaxSlots}
          dockMaxSlots={state.grid.dockMaxSlots}
          iconStyle={state.appearance.iconStyle}
          tintHue={state.appearance.tintHue}
          tintSaturation={state.appearance.tintSaturation}
          onDismiss={() => setSelectedPackage(null)}
          onMoveBackward={() => {
            moveItemIndex(selectedIdxOnPage, selectedIdxOnPage - 1);
            setSelectedPackage(null);
          }}
          onMoveForward={() => {
            moveItemIndex(selectedIdxOnPage, selectedIdxOnPage + 1);
            setSelectedPackage(null);
          }}
          onToggleDock={() => toggleDockApp(selectedApp.packageName)}
          onToggleHide={() => toggleHideApp(selectedApp.packageName)}
          onAddToFolder={() => handleGroupInFolder(selectedApp.packageName)}
          onEnterEditMode={() => {
            setSelectedPackage(null);
            if (state.grid.lockLayout) showToast('Desbloquea la distribución primero');
            else setIsEditing(true);
          }}
          onInfo={() => {
            const pkg = selectedApp.packageName;
            setSelectedPackage(null);
            setInfoPackage(pkg);
          }}
        />
      )}

      {infoApp && (
        <AppInfoModal
          app={infoApp}
          isInDock={dockSet.has(infoApp.packageName)}
          isHidden={hiddenSet.has(infoApp.packageName)}
          iconStyle={state.appearance.iconStyle}
          tintHue={state.appearance.tintHue}
          tintSaturation={state.appearance.tintSaturation}
          onClose={() => setInfoPackage(null)}
        />
      )}

      {launchedApp && (
        <AppLaunchOverlay
          app={launchedApp}
          iconStyle={state.appearance.iconStyle}
          tintHue={state.appearance.tintHue}
          tintSaturation={state.appearance.tintSaturation}
          onClose={() => setLaunchedPackage(null)}
        />
      )}
    </div>
  );
};
