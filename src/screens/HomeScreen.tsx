import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { LayoutGrid, ChevronLeft, ChevronRight } from 'lucide-react';
import type { AppInfo } from '../model/AppInfo';
import { LauncherStore } from '../data/LauncherStore';
import { DEFAULT_DOCK_PACKAGES } from '../data/AppRepository';
import { AiOSWallpaper } from '../components/AiOSWallpaper';
import { AppIcon } from '../components/AppIcon';
import { LiquidDock } from '../components/LiquidDock';
import { AppContextMenu } from '../components/AppContextMenu';
import { AppInfoModal } from '../components/AppInfoModal';
import { AppLaunchOverlay } from '../components/AppLaunchOverlay';
import { AppLibraryScreen } from './AppLibraryScreen';

interface HomeScreenProps {
  apps: AppInfo[];
}

const PAGE_SIZE = 16;

function formatClock(date: Date): string {
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${hours}:${minutes}`;
}

function capitalizeFirst(value: string): string {
  if (!value) return value;
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function formatFullDateEs(date: Date): string {
  const formatter = new Intl.DateTimeFormat('es-ES', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });
  return capitalizeFirst(formatter.format(date));
}

function formatMonthYearEs(date: Date): string {
  const formatter = new Intl.DateTimeFormat('es-ES', {
    month: 'long',
    year: 'numeric',
  });
  return capitalizeFirst(formatter.format(date));
}

export const HomeScreen: React.FC<HomeScreenProps> = ({ apps }) => {
  const store = useMemo(() => new LauncherStore(), []);

  const [showLibrary, setShowLibrary] = useState(false);
  const [query, setQuery] = useState('');
  const [now, setNow] = useState(() => new Date());
  const [currentPage, setCurrentPage] = useState(0);

  const [orderedPackages, setOrderedPackages] = useState<string[]>([]);
  const [dockPackages, setDockPackages] = useState<string[]>([]);
  const [hiddenPackages, setHiddenPackages] = useState<Set<string>>(() => new Set());
  const [selectedPackage, setSelectedPackage] = useState<string | null>(null);
  const [infoPackage, setInfoPackage] = useState<string | null>(null);
  const [launchedPackage, setLaunchedPackage] = useState<string | null>(null);

  const initializedRef = useRef(false);
  const swipeStartXRef = useRef<number | null>(null);

  const appMap = useMemo(() => {
    const map = new Map<string, AppInfo>();
    for (const app of apps) {
      map.set(app.packageName, app);
    }
    return map;
  }, [apps]);

  // Initialize persisted order, dock, and hidden apps from localStorage
  useEffect(() => {
    if (apps.length === 0) return;

    const packages = apps.map((a) => a.packageName);
    const packageSet = new Set(packages);

    const initialOrder = store.orderApps(packages);
    const initialDock = store.getConfiguredDock(packages, DEFAULT_DOCK_PACKAGES);
    const initialHidden = new Set(
      Array.from(store.getHiddenApps()).filter((pkg) => packageSet.has(pkg))
    );

    setOrderedPackages(initialOrder);
    setDockPackages(initialDock);
    setHiddenPackages(initialHidden);

    if (store.getDockApps().length === 0) {
      store.saveDockApps(initialDock);
    }
    initializedRef.current = true;
  }, [apps, store]);

  // Live clock updating every second
  useEffect(() => {
    const interval = window.setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => window.clearInterval(interval);
  }, []);

  // Persist changes to LauncherStore
  useEffect(() => {
    if (!initializedRef.current) return;
    if (orderedPackages.length > 0) {
      store.saveAppOrder(orderedPackages);
    }
  }, [orderedPackages, store]);

  useEffect(() => {
    if (!initializedRef.current) return;
    store.saveDockApps(dockPackages);
  }, [dockPackages, store]);

  useEffect(() => {
    if (!initializedRef.current) return;
    store.saveHiddenApps(hiddenPackages);
  }, [hiddenPackages, store]);

  const dockSet = useMemo(() => new Set(dockPackages), [dockPackages]);

  const visibleApps = useMemo(() => {
    return orderedPackages
      .filter((pkg) => !hiddenPackages.has(pkg))
      .filter((pkg) => !dockSet.has(pkg))
      .map((pkg) => appMap.get(pkg))
      .filter((app): app is AppInfo => app !== undefined);
  }, [orderedPackages, hiddenPackages, dockSet, appMap]);

  const pageCount = Math.max(1, Math.ceil(Math.max(visibleApps.length, 1) / PAGE_SIZE));

  // Clamp current page when apps are hidden/moved to dock
  useEffect(() => {
    if (currentPage >= pageCount) {
      setCurrentPage(pageCount - 1);
    }
  }, [currentPage, pageCount]);

  const dockApps = useMemo(() => {
    return dockPackages
      .map((pkg) => appMap.get(pkg))
      .filter((app): app is AppInfo => app !== undefined);
  }, [dockPackages, appMap]);

  const selectedApp = selectedPackage ? appMap.get(selectedPackage) ?? null : null;
  const infoApp = infoPackage ? appMap.get(infoPackage) ?? null : null;
  const launchedApp = launchedPackage ? appMap.get(launchedPackage) ?? null : null;

  const selectedIndex = selectedApp
    ? orderedPackages.indexOf(selectedApp.packageName)
    : -1;

  const handleMoveBackward = useCallback(() => {
    if (!selectedApp) return;
    setOrderedPackages((prev) => {
      const idx = prev.indexOf(selectedApp.packageName);
      if (idx <= 0) return prev;
      const next = [...prev];
      const [item] = next.splice(idx, 1);
      next.splice(idx - 1, 0, item);
      return next;
    });
    setSelectedPackage(null);
  }, [selectedApp]);

  const handleMoveForward = useCallback(() => {
    if (!selectedApp) return;
    setOrderedPackages((prev) => {
      const idx = prev.indexOf(selectedApp.packageName);
      if (idx < 0 || idx >= prev.length - 1) return prev;
      const next = [...prev];
      const [item] = next.splice(idx, 1);
      next.splice(idx + 1, 0, item);
      return next;
    });
    setSelectedPackage(null);
  }, [selectedApp]);

  const handleToggleDock = useCallback(() => {
    if (!selectedApp) return;
    const pkg = selectedApp.packageName;
    setDockPackages((prev) => {
      if (prev.includes(pkg)) {
        return prev.filter((item) => item !== pkg);
      }
      if (prev.length < 4) {
        return [...prev, pkg];
      }
      return prev;
    });
    // Also ensure an app added to the dock is no longer marked hidden
    setHiddenPackages((prev) => {
      if (!prev.has(pkg)) return prev;
      const next = new Set(prev);
      next.delete(pkg);
      return next;
    });
    setSelectedPackage(null);
  }, [selectedApp]);

  const handleToggleHide = useCallback(() => {
    if (!selectedApp) return;
    const pkg = selectedApp.packageName;
    setHiddenPackages((prev) => {
      const next = new Set(prev);
      if (next.has(pkg)) {
        next.delete(pkg);
      } else {
        next.add(pkg);
      }
      return next;
    });
    setDockPackages((prev) => prev.filter((item) => item !== pkg));
    setSelectedPackage(null);
  }, [selectedApp]);

  const handleOpenInfo = useCallback(() => {
    if (!selectedApp) return;
    const pkg = selectedApp.packageName;
    setSelectedPackage(null);
    setInfoPackage(pkg);
  }, [selectedApp]);

  const handleTouchStart = (e: React.TouchEvent) => {
    swipeStartXRef.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (swipeStartXRef.current === null) return;
    const deltaX = e.changedTouches[0].clientX - swipeStartXRef.current;
    swipeStartXRef.current = null;
    if (Math.abs(deltaX) < 50) return;

    if (deltaX < 0 && currentPage < pageCount - 1) {
      setCurrentPage((p) => p + 1);
    } else if (deltaX > 0 && currentPage > 0) {
      setCurrentPage((p) => p - 1);
    }
  };

  const handlePagerKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowRight' && currentPage < pageCount - 1) {
      setCurrentPage((p) => p + 1);
    } else if (e.key === 'ArrowLeft' && currentPage > 0) {
      setCurrentPage((p) => p - 1);
    }
  };

  const pageApps = useMemo(() => {
    return visibleApps.slice(currentPage * PAGE_SIZE, (currentPage + 1) * PAGE_SIZE);
  }, [visibleApps, currentPage]);

  return (
    <div className="relative w-full h-full overflow-hidden">
      <AiOSWallpaper />

      {showLibrary ? (
        <AppLibraryScreen
          apps={apps}
          hiddenPackages={hiddenPackages}
          query={query}
          onQueryChange={setQuery}
          onLaunchApp={(pkg) => setLaunchedPackage(pkg)}
          onLongClick={(pkg) => setSelectedPackage(pkg)}
          onClose={() => {
            setShowLibrary(false);
            setQuery('');
          }}
        />
      ) : (
        <main
          className="relative z-10 w-full max-w-[460px] mx-auto h-full flex flex-col px-[23px] pt-[15px] pb-[7px]"
          aria-label="Pantalla de inicio de AiOS Launcher"
        >
          {/* Reloj */}
          <header className="w-full pt-[10px] pb-[20px] shrink-0">
            <time
              dateTime={now.toISOString()}
              className="block text-[72px] sm:text-[76px] leading-[76px] font-light tracking-[-0.06em] text-[#29283D] tabular-nums"
            >
              {formatClock(now)}
            </time>
            <p className="mt-1 text-[14px] font-medium text-[#29283D]/65">
              {formatFullDateEs(now)}
            </p>
          </header>

          {/* Widget de fecha */}
          <div className="aios-widget-surface w-full rounded-[24px] px-[19px] py-[13px] mb-[17px] flex items-center shrink-0">
            <div className="flex-1 min-w-0">
              <p className="text-[9px] font-bold tracking-[0.2em] text-[#29283D]/48">
                CALENDARIO
              </p>
              <p className="text-[17px] font-semibold text-[#29283D] leading-snug">
                {formatMonthYearEs(now)}
              </p>
            </div>
            <span className="text-[38px] leading-none font-light text-[#7779C9] tabular-nums shrink-0">
              {now.getDate()}
            </span>
          </div>

          {/* Aplicaciones */}
          <div
            className="relative flex-1 min-h-0 flex flex-col"
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
            onKeyDown={handlePagerKeyDown}
          >
            {visibleApps.length === 0 ? (
              <div className="flex-1 flex items-center justify-center">
                <p className="text-[15px] text-[#29283D]">
                  Tu escritorio está vacío
                </p>
              </div>
            ) : (
              <div className="flex-1 overflow-y-auto aios-scroll pt-2 pb-3 -mx-1 px-1">
                <div
                  key={currentPage}
                  className="grid grid-cols-4 gap-x-2 gap-y-[21px] justify-items-center animate-aios-fade"
                >
                  {pageApps.map((app) => (
                    <AppIcon
                      key={app.packageName}
                      app={app}
                      onClick={() => setLaunchedPackage(app.packageName)}
                      onLongClick={() => setSelectedPackage(app.packageName)}
                      size="home"
                      labelColorClass="text-[#29283D]"
                    />
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Indicadores */}
          {pageCount > 1 ? (
            <div
              className="w-full py-2.5 flex items-center justify-center gap-1.5 shrink-0"
              role="navigation"
              aria-label="Páginas del escritorio"
            >
              <button
                type="button"
                onClick={() => setCurrentPage((p) => Math.max(0, p - 1))}
                disabled={currentPage === 0}
                aria-label="Página anterior"
                className="w-7 h-7 rounded-full flex items-center justify-center text-[#29283D]/60 hover:bg-white/40 disabled:opacity-25 disabled:hover:bg-transparent transition-colors cursor-pointer disabled:cursor-default focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7779E8]"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              <div className="flex items-center gap-[6px]">
                {Array.from({ length: pageCount }).map((_, index) => {
                  const isActive = currentPage === index;
                  return (
                    <button
                      key={`page-dot-${index}`}
                      type="button"
                      onClick={() => setCurrentPage(index)}
                      aria-label={`Ir a la página ${index + 1}`}
                      aria-current={isActive ? 'page' : undefined}
                      className={`h-[6px] rounded-full transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7779E8] ${
                        isActive
                          ? 'w-[19px] bg-white shadow-[0_1px_4px_rgba(41,40,61,0.18)]'
                          : 'w-[6px] bg-white/55 hover:bg-white/80'
                      }`}
                    />
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => setCurrentPage((p) => Math.min(pageCount - 1, p + 1))}
                disabled={currentPage === pageCount - 1}
                aria-label="Página siguiente"
                className="w-7 h-7 rounded-full flex items-center justify-center text-[#29283D]/60 hover:bg-white/40 disabled:opacity-25 disabled:hover:bg-transparent transition-colors cursor-pointer disabled:cursor-default focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7779E8]"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="h-[26px] shrink-0" aria-hidden="true" />
          )}

          {/* Dock */}
          <div className="shrink-0">
            <LiquidDock
              apps={dockApps}
              onLaunch={(pkg) => setLaunchedPackage(pkg)}
              onLongClick={(pkg) => setSelectedPackage(pkg)}
            />
          </div>

          {/* Botón Biblioteca */}
          <button
            type="button"
            onClick={() => setShowLibrary(true)}
            aria-label="Biblioteca"
            title="Abrir biblioteca de aplicaciones"
            className="self-center mt-1 w-11 h-11 rounded-full flex items-center justify-center text-[#29283D]/65 hover:text-[#29283D] hover:bg-white/35 active:scale-95 transition-all cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7779E8]"
          >
            <LayoutGrid className="w-[22px] h-[22px]" strokeWidth={1.9} />
          </button>
        </main>
      )}

      {selectedApp && (
        <AppContextMenu
          app={selectedApp}
          isInDock={dockSet.has(selectedApp.packageName)}
          isHidden={hiddenPackages.has(selectedApp.packageName)}
          canMoveBackward={selectedIndex > 0}
          canMoveForward={selectedIndex >= 0 && selectedIndex < orderedPackages.length - 1}
          canAddToDock={dockPackages.length < 4}
          onDismiss={() => setSelectedPackage(null)}
          onMoveBackward={handleMoveBackward}
          onMoveForward={handleMoveForward}
          onToggleDock={handleToggleDock}
          onToggleHide={handleToggleHide}
          onInfo={handleOpenInfo}
        />
      )}

      {infoApp && (
        <AppInfoModal
          app={infoApp}
          isInDock={dockSet.has(infoApp.packageName)}
          isHidden={hiddenPackages.has(infoApp.packageName)}
          onClose={() => setInfoPackage(null)}
        />
      )}

      {launchedApp && (
        <AppLaunchOverlay
          app={launchedApp}
          onClose={() => setLaunchedPackage(null)}
        />
      )}
    </div>
  );
};
