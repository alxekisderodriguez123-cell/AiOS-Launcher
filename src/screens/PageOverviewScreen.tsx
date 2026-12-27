import React from 'react';
import { Plus, X, ArrowLeft, ArrowRight, Check } from 'lucide-react';
import type { AppInfo, DesktopPage, IconStyle } from '../model/types';
import { OpticalGlassSurface } from '../optical/OpticalGlassSurface';
import { AppIconGraphic } from '../components/AppIcon';

interface PageOverviewScreenProps {
  pages: DesktopPage[];
  currentPage: number;
  appMap: Map<string, AppInfo>;
  iconStyle: IconStyle;
  tintHue: number;
  tintSaturation: number;
  onSelectPage: (index: number) => void;
  onAddPage: () => void;
  onDeletePage: (index: number) => void;
  onMovePage: (index: number, delta: number) => void;
  onClose: () => void;
}

export const PageOverviewScreen: React.FC<PageOverviewScreenProps> = ({
  pages,
  currentPage,
  appMap,
  iconStyle,
  tintHue,
  tintSaturation,
  onSelectPage,
  onAddPage,
  onDeletePage,
  onMovePage,
  onClose,
}) => {
  return (
    <div
      className="fixed inset-0 z-40 flex flex-col p-5 bg-black/28 backdrop-blur-xl animate-aios-fade"
      role="dialog"
      aria-modal="true"
      aria-label="Vista general de páginas"
    >
      <div className="w-full max-w-[920px] mx-auto flex flex-col h-full">
        <div className="flex items-center justify-between mb-6 shrink-0">
          <div>
            <h2 className="text-2xl font-semibold text-white tracking-tight">Páginas</h2>
            <p className="text-xs text-white/70 mt-0.5 tabular-nums">
              {pages.length} {pages.length === 1 ? 'página' : 'páginas'} en tu escritorio
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] rounded-full text-sm font-semibold bg-white text-[#1F2033] hover:bg-white/90 transition-colors cursor-pointer"
          >
            <Check className="w-4 h-4" />
            <span>Listo</span>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto aios-scroll pb-6">
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-5">
            {pages.map((page, index) => {
              const isActive = index === currentPage;
              return (
                <div key={page.id} className="flex flex-col items-center gap-2.5">
                  <div className="relative w-full aspect-[9/15]">
                    <OpticalGlassSurface
                      radiusClass="rounded-[24px]"
                      tintStrength="normal"
                      interactive
                      onClick={() => {
                        onSelectPage(index);
                        onClose();
                      }}
                      className={`w-full h-full p-3 flex flex-col ${
                        isActive ? 'ring-2 ring-[#7779E8] ring-offset-2 ring-offset-transparent' : ''
                      }`}
                    >
                      <div className="flex items-center justify-between text-[10px] font-semibold opacity-75 mb-2 text-[#1F2033] dark:text-white">
                        <span className="truncate">{page.title}</span>
                        <span className="tabular-nums">{index + 1}</span>
                      </div>

                      <div className="grid grid-cols-3 gap-1.5 flex-1 content-start overflow-hidden">
                        {page.items.slice(0, 12).map((item) => {
                          if (item.type === 'widget') {
                            return (
                              <div
                                key={item.id}
                                className={`${
                                  item.size === 'large' ? 'col-span-3' : 'col-span-2'
                                } h-8 rounded-lg bg-[#7779E8]/28 border border-white/40 flex items-center justify-center text-[8px] font-semibold text-[#1F2033] dark:text-white`}
                              >
                                {item.kind}
                              </div>
                            );
                          }
                          if (item.type === 'folder') {
                            return (
                              <div
                                key={item.id}
                                className="w-7 h-7 rounded-lg bg-white/40 dark:bg-white/15 border border-white/50"
                              />
                            );
                          }
                          const app = appMap.get(item.packageName);
                          if (!app) return null;
                          return (
                            <AppIconGraphic
                              key={item.id}
                              app={app}
                              size="mini"
                              iconStyle={iconStyle}
                              tintHue={tintHue}
                              tintSaturation={tintSaturation}
                            />
                          );
                        })}
                      </div>
                    </OpticalGlassSurface>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onMovePage(index, -1)}
                      disabled={index === 0}
                      aria-label="Mover página a la izquierda"
                      className="w-8 h-8 rounded-full bg-white/22 text-white hover:bg-white/35 disabled:opacity-30 flex items-center justify-center cursor-pointer"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                    </button>

                    {pages.length > 1 && (
                      <button
                        type="button"
                        onClick={() => onDeletePage(index)}
                        aria-label={`Eliminar ${page.title}`}
                        className="w-8 h-8 rounded-full bg-white/22 text-white hover:bg-red-500/80 flex items-center justify-center cursor-pointer transition-colors"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => onMovePage(index, 1)}
                      disabled={index === pages.length - 1}
                      aria-label="Mover página a la derecha"
                      className="w-8 h-8 rounded-full bg-white/22 text-white hover:bg-white/35 disabled:opacity-30 flex items-center justify-center cursor-pointer"
                    >
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}

            {/* Add new page tile */}
            <div className="flex flex-col items-center gap-2.5">
              <button
                type="button"
                onClick={onAddPage}
                className="w-full aspect-[9/15] rounded-[24px] border-2 border-dashed border-white/45 hover:border-white hover:bg-white/10 transition-colors flex flex-col items-center justify-center gap-2 text-white cursor-pointer"
              >
                <Plus className="w-8 h-8" />
                <span className="text-xs font-medium">Añadir página</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
