import React, { useMemo, useEffect, useState } from 'react';
import { Search, X, SlidersHorizontal, ArrowDownAZ, Eye, EyeOff } from 'lucide-react';
import type { AppInfo, IconStyle, LibrarySort } from '../model/types';
import { OpticalGlassSurface } from '../optical/OpticalGlassSurface';
import { AppIcon } from '../components/AppIcon';

interface AppLibraryScreenProps {
  apps: AppInfo[];
  hiddenPackages: Set<string>;
  query: string;
  columns: 4 | 5 | 6;
  sort: LibrarySort;
  showHidden: boolean;
  iconStyle: IconStyle;
  tintHue: number;
  tintSaturation: number;
  iconScale: number;
  onQueryChange: (query: string) => void;
  onSortChange: (sort: LibrarySort) => void;
  onToggleShowHidden: () => void;
  onOpenSettings: () => void;
  onLaunchApp: (packageName: string) => void;
  onLongClick: (packageName: string) => void;
  onClose: () => void;
}

export const AppLibraryScreen: React.FC<AppLibraryScreenProps> = ({
  apps,
  hiddenPackages,
  query,
  columns,
  sort,
  showHidden,
  iconStyle,
  tintHue,
  tintSaturation,
  iconScale,
  onQueryChange,
  onSortChange,
  onToggleShowHidden,
  onOpenSettings,
  onLaunchApp,
  onLongClick,
  onClose,
}) => {
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (menuOpen) setMenuOpen(false);
        else onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose, menuOpen]);

  const filteredApps = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    const list = apps.filter((app) => {
      if (!showHidden && hiddenPackages.has(app.packageName)) return false;
      if (!normalized) return true;
      return (
        app.name.toLowerCase().includes(normalized) ||
        app.category.toLowerCase().includes(normalized)
      );
    });

    return list.sort((a, b) => {
      if (sort === 'za') return b.name.toLowerCase().localeCompare(a.name.toLowerCase(), 'es');
      if (sort === 'category') {
        const cat = a.category.localeCompare(b.category, 'es');
        if (cat !== 0) return cat;
      }
      return a.name.toLowerCase().localeCompare(b.name.toLowerCase(), 'es');
    });
  }, [apps, query, sort, showHidden, hiddenPackages]);

  const gridClass =
    columns === 6 ? 'grid-cols-6' : columns === 5 ? 'grid-cols-5' : 'grid-cols-4';

  const effectiveScale = columns === 6 ? Math.min(iconScale, 0.8) : columns === 5 ? Math.min(iconScale, 0.9) : iconScale;

  return (
    <section
      className="fixed inset-0 z-30 flex flex-col bg-white/35 dark:bg-[#0F1120]/58 backdrop-blur-2xl animate-aios-fade"
      aria-label="Biblioteca de aplicaciones"
    >
      <div className="w-full max-w-[540px] mx-auto flex flex-col h-full px-5 pt-5">
        <header className="flex items-center justify-between pb-4 shrink-0">
          <div className="min-w-0">
            <p className="text-[10px] font-bold tracking-[0.22em] text-[#1F2033]/52 dark:text-white/52">
              APLICACIONES
            </p>
            <h1 className="text-[30px] leading-tight font-semibold tracking-[-0.03em] text-[#1F2033] dark:text-white">
              Biblioteca
            </h1>
          </div>

          <div className="flex items-center gap-1.5 relative">
            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              aria-label="Opciones de biblioteca"
              className="w-10 h-10 rounded-full flex items-center justify-center text-[#1F2033] dark:text-white hover:bg-black/8 dark:hover:bg-white/12 transition-colors cursor-pointer"
            >
              <ArrowDownAZ className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={onOpenSettings}
              aria-label="Ajustes de AiOS"
              className="w-10 h-10 rounded-full flex items-center justify-center text-[#1F2033] dark:text-white hover:bg-black/8 dark:hover:bg-white/12 transition-colors cursor-pointer"
            >
              <SlidersHorizontal className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar biblioteca"
              className="w-10 h-10 rounded-full flex items-center justify-center text-[#1F2033] dark:text-white hover:bg-black/8 dark:hover:bg-white/12 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            {menuOpen && (
              <div
                className="absolute right-0 top-12 z-40 w-52 animate-aios-scale"
                onClick={(e) => e.stopPropagation()}
              >
                <OpticalGlassSurface
                  radiusClass="rounded-[22px]"
                  tintStrength="strong"
                  className="p-2 text-sm text-[#1F2033] dark:text-white"
                >
                  <button
                    type="button"
                    onClick={() => {
                      onSortChange('az');
                      setMenuOpen(false);
                    }}
                    className={`w-full px-3 py-2 rounded-xl text-left cursor-pointer hover:bg-[#7779E8]/12 ${
                      sort === 'az' ? 'font-semibold text-[#7779E8] dark:text-[#A5A4FF]' : ''
                    }`}
                  >
                    Ordenar A–Z
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onSortChange('za');
                      setMenuOpen(false);
                    }}
                    className={`w-full px-3 py-2 rounded-xl text-left cursor-pointer hover:bg-[#7779E8]/12 ${
                      sort === 'za' ? 'font-semibold text-[#7779E8] dark:text-[#A5A4FF]' : ''
                    }`}
                  >
                    Ordenar Z–A
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onSortChange('category');
                      setMenuOpen(false);
                    }}
                    className={`w-full px-3 py-2 rounded-xl text-left cursor-pointer hover:bg-[#7779E8]/12 ${
                      sort === 'category' ? 'font-semibold text-[#7779E8] dark:text-[#A5A4FF]' : ''
                    }`}
                  >
                    Agrupar por categoría
                  </button>
                  <div className="my-1 h-px bg-black/10 dark:bg-white/12" />
                  <button
                    type="button"
                    onClick={() => {
                      onToggleShowHidden();
                      setMenuOpen(false);
                    }}
                    className="w-full px-3 py-2 rounded-xl text-left cursor-pointer hover:bg-[#7779E8]/12 inline-flex items-center gap-2"
                  >
                    {showHidden ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    <span>{showHidden ? 'Ocultar ocultas' : 'Mostrar ocultas'}</span>
                  </button>
                </OpticalGlassSurface>
              </div>
            )}
          </div>
        </header>

        <OpticalGlassSurface
          radiusClass="rounded-[24px]"
          tintStrength="normal"
          className="relative shrink-0 h-12 flex items-center px-4 gap-3"
        >
          <Search
            className="w-5 h-5 text-[#1F2033]/50 dark:text-white/50 shrink-0"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            placeholder="Buscar aplicaciones"
            aria-label="Buscar aplicaciones"
            className="flex-1 bg-transparent text-[15px] text-[#1F2033] dark:text-white placeholder:text-[#1F2033]/48 dark:placeholder:text-white/48 focus:outline-none"
          />
          {query.length > 0 && (
            <button
              type="button"
              onClick={() => onQueryChange('')}
              aria-label="Limpiar búsqueda"
              className="w-8 h-8 rounded-full flex items-center justify-center text-[#1F2033]/55 dark:text-white/55 hover:bg-black/10 dark:hover:bg-white/12 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </OpticalGlassSurface>

        <div className="mt-4 mb-3 flex items-center justify-between text-xs font-medium text-[#1F2033]/58 dark:text-white/58 shrink-0">
          <span className="tabular-nums">
            {filteredApps.length} {filteredApps.length === 1 ? 'aplicación' : 'aplicaciones'}
          </span>
          <span>
            {columns} columnas · {sort === 'az' ? 'A–Z' : sort === 'za' ? 'Z–A' : 'Categoría'}
          </span>
        </div>

        {filteredApps.length === 0 ? (
          <div className="flex-1 flex items-center justify-center pb-12">
            <p className="text-[15px] text-[#1F2033]/65 dark:text-white/65">
              No se encontraron aplicaciones
            </p>
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto aios-scroll pb-9 -mx-1 px-1">
            <div className={`grid ${gridClass} gap-x-1.5 gap-y-5 justify-items-center`}>
              {filteredApps.map((app) => (
                <AppIcon
                  key={app.packageName}
                  app={app}
                  onClick={() => onLaunchApp(app.packageName)}
                  onLongClick={() => onLongClick(app.packageName)}
                  size="library"
                  scale={effectiveScale}
                  iconStyle={iconStyle}
                  tintHue={tintHue}
                  tintSaturation={tintSaturation}
                  labelColorClass="text-[#1F2033] dark:text-white"
                  isHidden={hiddenPackages.has(app.packageName)}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
