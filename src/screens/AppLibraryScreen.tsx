import React, { useMemo, useEffect } from 'react';
import { Search, X } from 'lucide-react';
import type { AppInfo } from '../model/AppInfo';
import { AppIcon } from '../components/AppIcon';

interface AppLibraryScreenProps {
  apps: AppInfo[];
  hiddenPackages: Set<string>;
  query: string;
  onQueryChange: (query: string) => void;
  onLaunchApp: (packageName: string) => void;
  onLongClick: (packageName: string) => void;
  onClose: () => void;
}

export const AppLibraryScreen: React.FC<AppLibraryScreenProps> = ({
  apps,
  hiddenPackages,
  query,
  onQueryChange,
  onLaunchApp,
  onLongClick,
  onClose,
}) => {
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose]);

  const filteredApps = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return apps
      .filter((app) => app.name.toLowerCase().includes(normalized))
      .sort((a, b) => a.name.toLowerCase().localeCompare(b.name.toLowerCase(), 'es'));
  }, [apps, query]);

  return (
    <section
      className="fixed inset-0 z-20 aios-library-bg flex flex-col animate-aios-fade"
      aria-label="Biblioteca de aplicaciones"
    >
      <div className="w-full max-w-[480px] mx-auto flex flex-col h-full px-[22px] pt-[18px]">
        <header className="flex items-center pb-5 shrink-0">
          <div className="flex-1 min-w-0">
            <p className="text-[10px] font-bold tracking-[0.24em] text-[#29283D]/52">
              APLICACIONES
            </p>
            <h1 className="text-[32px] leading-tight font-semibold tracking-[-0.03em] text-[#29283D]">
              Biblioteca
            </h1>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar biblioteca"
            className="w-11 h-11 rounded-full flex items-center justify-center text-[#29283D] hover:bg-[#29283D]/8 active:scale-95 transition-all cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7779E8]"
          >
            <X className="w-6 h-6" strokeWidth={2} />
          </button>
        </header>

        <div className="relative shrink-0">
          <Search
            className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#29283D]/50 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            placeholder="Buscar aplicaciones"
            aria-label="Buscar aplicaciones"
            className="aios-search-input w-full h-12 pl-12 pr-10 rounded-[22px] text-[15px] text-[#29283D] placeholder:text-[#29283D]/45"
          />
          {query.length > 0 && (
            <button
              type="button"
              onClick={() => onQueryChange('')}
              aria-label="Limpiar búsqueda"
              className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full flex items-center justify-center text-[#29283D]/55 hover:bg-[#29283D]/10 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <p className="mt-5 mb-[15px] text-[12px] font-medium text-[#29283D]/55 tabular-nums shrink-0">
          {filteredApps.length} {filteredApps.length === 1 ? 'aplicación' : 'aplicaciones'}
        </p>

        {filteredApps.length === 0 ? (
          <div className="flex-1 flex items-center justify-center pb-12">
            <p className="text-[15px] text-[#29283D]/65">
              No se encontraron aplicaciones
            </p>
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto aios-scroll pb-9 -mx-1 px-1">
            <div className="grid grid-cols-4 gap-x-2 gap-y-[23px] justify-items-center">
              {filteredApps.map((app) => (
                <AppIcon
                  key={app.packageName}
                  app={app}
                  onClick={() => onLaunchApp(app.packageName)}
                  onLongClick={() => onLongClick(app.packageName)}
                  size="library"
                  labelColorClass="text-[#29283D]"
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
