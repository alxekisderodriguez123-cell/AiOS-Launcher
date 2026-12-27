import React, { useState } from 'react';
import {
  Sun,
  Moon,
  Sparkles,
  Search,
  LayoutGrid,
  SlidersHorizontal,
  Layers,
  Lock,
  Unlock,
  ArrowDownUp,
  Maximize,
  Download,
  Trash2,
  Plus,
  Minus,
  X,
  Check,
  ArrowLeft,
  ArrowRight,
} from 'lucide-react';
import type { QuickTileId } from '../model/types';
import { QUICK_TILE_REGISTRY } from '../data/presets';
import { OpticalGlassSurface } from '../optical/OpticalGlassSurface';

interface QuickAccessPanelProps {
  tiles: QuickTileId[];
  isDark: boolean;
  lockLayout: boolean;
  onUpdateTiles: (next: QuickTileId[]) => void;
  onExecute: (id: QuickTileId) => void;
  onClose: () => void;
}

const TILE_ICON: Record<QuickTileId, React.ReactNode> = {
  theme: null, // Dynamic sun/moon
  'optical-studio': <Sparkles className="w-5 h-5" />,
  search: <Search className="w-5 h-5" />,
  library: <LayoutGrid className="w-5 h-5" />,
  edit: <SlidersHorizontal className="w-5 h-5" />,
  overview: <Layers className="w-5 h-5" />,
  'lock-layout': null, // Dynamic lock/unlock
  'auto-arrange': <ArrowDownUp className="w-5 h-5" />,
  fullscreen: <Maximize className="w-5 h-5" />,
  backup: <Download className="w-5 h-5" />,
  settings: <SlidersHorizontal className="w-5 h-5" />,
  'clear-history': <Trash2 className="w-5 h-5" />,
};

export const QuickAccessPanel: React.FC<QuickAccessPanelProps> = ({
  tiles,
  isDark,
  lockLayout,
  onUpdateTiles,
  onExecute,
  onClose,
}) => {
  const [editing, setEditing] = useState(false);

  const availableToAdd = QUICK_TILE_REGISTRY.filter((t) => !tiles.includes(t.id));

  const moveTile = (index: number, delta: number) => {
    const target = index + delta;
    if (target < 0 || target >= tiles.length) return;
    const next = [...tiles];
    const [item] = next.splice(index, 1);
    next.splice(target, 0, item);
    onUpdateTiles(next);
  };

  const removeTile = (id: QuickTileId) => {
    onUpdateTiles(tiles.filter((t) => t !== id));
  };

  const addTile = (id: QuickTileId) => {
    if (tiles.includes(id)) return;
    onUpdateTiles([...tiles, id]);
  };

  return (
    <div
      className="fixed inset-0 z-40 flex items-start justify-center p-4 sm:p-6 pt-12 bg-black/24 backdrop-blur-lg animate-aios-fade"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Panel de accesos rápidos"
    >
      <div
        className="w-full max-w-[440px] animate-aios-scale"
        onClick={(e) => e.stopPropagation()}
      >
        <OpticalGlassSurface
          radiusClass="rounded-[34px]"
          tintStrength="strong"
          className="p-5 text-[#1F2033] dark:text-[#F4F4FF]"
        >
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-lg font-semibold tracking-tight">Accesos rápidos</h2>
              <p className="text-xs opacity-60">
                Acciones nativas del launcher AiOS
              </p>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setEditing((v) => !v)}
                className="px-3 h-9 rounded-full text-xs font-medium bg-[#7779E8]/14 text-[#7779E8] dark:text-[#A5A4FF] hover:bg-[#7779E8]/22 transition-colors inline-flex items-center gap-1.5 cursor-pointer"
              >
                {editing ? (
                  <>
                    <Check className="w-3.5 h-3.5" /> Listo
                  </>
                ) : (
                  'Organizar'
                )}
              </button>
              <button
                type="button"
                onClick={onClose}
                aria-label="Cerrar panel"
                className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-black/8 dark:hover:bg-white/12 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            {tiles.map((id, idx) => {
              const meta = QUICK_TILE_REGISTRY.find((t) => t.id === id);
              if (!meta) return null;

              const icon =
                id === 'theme' ? (
                  isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />
                ) : id === 'lock-layout' ? (
                  lockLayout ? <Lock className="w-5 h-5" /> : <Unlock className="w-5 h-5" />
                ) : (
                  TILE_ICON[id]
                );

              const activeHighlight =
                (id === 'lock-layout' && lockLayout) || (id === 'theme' && isDark);

              return (
                <div
                  key={id}
                  className={`relative rounded-[20px] transition-colors ${
                    activeHighlight
                      ? 'bg-[#7779E8] text-white'
                      : 'bg-white/48 dark:bg-white/10 text-[#1F2033] dark:text-white'
                  }`}
                >
                  {editing && (
                    <button
                      type="button"
                      onClick={() => removeTile(id)}
                      aria-label={`Quitar ${meta.label}`}
                      className="absolute -top-1.5 -right-1.5 z-10 w-6 h-6 rounded-full bg-white dark:bg-[#22243A] text-[#1F2033] dark:text-white border border-black/10 dark:border-white/20 shadow flex items-center justify-center cursor-pointer"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                  )}

                  <button
                    type="button"
                    disabled={editing}
                    onClick={() => {
                      onExecute(id);
                      if (id !== 'theme' && id !== 'lock-layout' && id !== 'fullscreen') {
                        onClose();
                      }
                    }}
                    className="w-full min-h-[78px] p-3 flex flex-col items-start justify-between text-left rounded-[20px] hover:bg-black/5 dark:hover:bg-white/8 transition-colors cursor-pointer disabled:cursor-default"
                  >
                    <span>{icon}</span>
                    <span className="text-xs font-semibold truncate w-full">{meta.label}</span>
                  </button>

                  {editing && (
                    <div className="absolute bottom-1.5 right-1.5 flex items-center gap-0.5">
                      <button
                        type="button"
                        onClick={() => moveTile(idx, -1)}
                        disabled={idx === 0}
                        aria-label="Mover antes"
                        className="w-5 h-5 rounded-full bg-black/12 dark:bg-white/16 flex items-center justify-center disabled:opacity-30 cursor-pointer"
                      >
                        <ArrowLeft className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveTile(idx, 1)}
                        disabled={idx === tiles.length - 1}
                        aria-label="Mover después"
                        className="w-5 h-5 rounded-full bg-black/12 dark:bg-white/16 flex items-center justify-center disabled:opacity-30 cursor-pointer"
                      >
                        <ArrowRight className="w-3 h-3" />
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {editing && availableToAdd.length > 0 && (
            <div className="mt-5 pt-4 border-t border-black/10 dark:border-white/12">
              <p className="text-xs font-medium opacity-60 mb-2.5">Añadir controles</p>
              <div className="flex flex-wrap gap-2">
                {availableToAdd.map((meta) => (
                  <button
                    key={meta.id}
                    type="button"
                    onClick={() => addTile(meta.id)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium bg-white/55 dark:bg-white/12 hover:bg-[#7779E8]/20 transition-colors cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5 text-[#7779E8] dark:text-[#A5A4FF]" />
                    <span>{meta.label}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </OpticalGlassSurface>
      </div>
    </div>
  );
};
