import React, { useEffect, useMemo, useRef } from 'react';
import { Search, X, Clock, Trash2 } from 'lucide-react';
import type { AppInfo, IconStyle } from '../model/types';
import { OpticalGlassSurface } from '../optical/OpticalGlassSurface';
import { AppIcon } from '../components/AppIcon';

interface GlobalSearchSheetProps {
  apps: AppInfo[];
  query: string;
  history: string[];
  saveHistory: boolean;
  iconStyle: IconStyle;
  tintHue: number;
  tintSaturation: number;
  onQueryChange: (q: string) => void;
  onLaunchApp: (pkg: string) => void;
  onClearHistory: () => void;
  onClose: () => void;
}

export const GlobalSearchSheet: React.FC<GlobalSearchSheetProps> = ({
  apps,
  query,
  history,
  saveHistory,
  iconStyle,
  tintHue,
  tintSaturation,
  onQueryChange,
  onLaunchApp,
  onClearHistory,
  onClose,
}) => {
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    inputRef.current?.focus();
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose]);

  const normalized = query.trim().toLowerCase();

  const results = useMemo(() => {
    if (!normalized) return [];
    return apps
      .filter(
        (app) =>
          app.name.toLowerCase().includes(normalized) ||
          app.category.toLowerCase().includes(normalized) ||
          app.packageName.toLowerCase().includes(normalized)
      )
      .slice(0, 12);
  }, [apps, normalized]);

  const suggestedApps = useMemo(() => apps.slice(0, 8), [apps]);

  return (
    <div
      className="fixed inset-0 z-40 flex flex-col justify-between p-4 sm:p-6 bg-black/22 backdrop-blur-xl animate-aios-fade"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Búsqueda global"
    >
      <div
        className="w-full max-w-[460px] mx-auto flex-1 flex flex-col min-h-0 gap-4 pt-2"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold tracking-wide text-[#1F2033] dark:text-white">
            {normalized ? 'Resultados' : 'Sugerencias'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar búsqueda"
            className="w-9 h-9 rounded-full flex items-center justify-center bg-white/45 dark:bg-white/12 text-[#1F2033] dark:text-white hover:bg-white/70 dark:hover:bg-white/22 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <OpticalGlassSurface
          radiusClass="rounded-[30px]"
          tintStrength="normal"
          className="p-4 max-h-[55vh] overflow-y-auto aios-scroll"
        >
          {normalized ? (
            results.length > 0 ? (
              <div className="grid grid-cols-4 gap-x-2 gap-y-4 justify-items-center">
                {results.map((app) => (
                  <AppIcon
                    key={app.packageName}
                    app={app}
                    onClick={() => onLaunchApp(app.packageName)}
                    size="library"
                    iconStyle={iconStyle}
                    tintHue={tintHue}
                    tintSaturation={tintSaturation}
                    labelColorClass="text-[#1F2033] dark:text-white"
                  />
                ))}
              </div>
            ) : (
              <p className="py-10 text-center text-sm text-[#1F2033]/65 dark:text-white/65">
                Sin coincidencias para «{query.trim()}»
              </p>
            )
          ) : (
            <div className="grid grid-cols-4 gap-x-2 gap-y-4 justify-items-center">
              {suggestedApps.map((app) => (
                <AppIcon
                  key={app.packageName}
                  app={app}
                  onClick={() => onLaunchApp(app.packageName)}
                  size="library"
                  iconStyle={iconStyle}
                  tintHue={tintHue}
                  tintSaturation={tintSaturation}
                  labelColorClass="text-[#1F2033] dark:text-white"
                />
              ))}
            </div>
          )}
        </OpticalGlassSurface>

        {!normalized && saveHistory && history.length > 0 && (
          <OpticalGlassSurface
            radiusClass="rounded-[24px]"
            tintStrength="subtle"
            className="p-3.5 text-[#1F2033] dark:text-white"
          >
            <div className="flex items-center justify-between mb-2 px-1">
              <span className="text-xs font-medium opacity-65 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5" /> Recientes
              </span>
              <button
                type="button"
                onClick={onClearHistory}
                className="text-xs font-medium text-[#7779E8] dark:text-[#A5A4FF] inline-flex items-center gap-1 hover:underline cursor-pointer"
              >
                <Trash2 className="w-3 h-3" /> Borrar
              </button>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {history.map((term) => (
                <button
                  key={term}
                  type="button"
                  onClick={() => onQueryChange(term)}
                  className="px-3 py-1.5 rounded-xl text-xs font-medium bg-white/55 dark:bg-white/12 hover:bg-white/80 dark:hover:bg-white/22 transition-colors cursor-pointer"
                >
                  {term}
                </button>
              ))}
            </div>
          </OpticalGlassSurface>
        )}
      </div>

      {/* Bottom floating search bar reachable by thumb */}
      <div
        className="w-full max-w-[460px] mx-auto pt-3"
        onClick={(e) => e.stopPropagation()}
      >
        <OpticalGlassSurface
          radiusClass="rounded-[26px]"
          tintStrength="strong"
          className="flex items-center gap-3 px-4 h-14"
        >
          <Search className="w-5 h-5 text-[#1F2033]/55 dark:text-white/55 shrink-0" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            placeholder="Buscar apps o categorías..."
            aria-label="Buscar apps o categorías"
            className="flex-1 bg-transparent text-[15px] text-[#1F2033] dark:text-white placeholder:text-[#1F2033]/48 dark:placeholder:text-white/48 focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => onQueryChange('')}
              aria-label="Limpiar búsqueda"
              className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-black/10 dark:hover:bg-white/12 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </OpticalGlassSurface>
      </div>
    </div>
  );
};
