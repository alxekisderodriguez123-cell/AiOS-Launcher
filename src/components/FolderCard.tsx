import React from 'react';
import { Minus, X, FolderOpen } from 'lucide-react';
import type { AppInfo, FolderItem, IconStyle } from '../model/types';
import { OpticalGlassSurface } from '../optical/OpticalGlassSurface';
import { AppIcon, AppIconGraphic } from './AppIcon';

interface FolderCardProps {
  folder: FolderItem;
  appMap: Map<string, AppInfo>;
  scale: number;
  showLabel: boolean;
  iconStyle: IconStyle;
  tintHue: number;
  tintSaturation: number;
  labelColorClass: string;
  isEditing: boolean;
  onOpen: () => void;
  onRemoveFolder: () => void;
}

export const FolderCard: React.FC<FolderCardProps> = ({
  folder,
  appMap,
  scale,
  showLabel,
  iconStyle,
  tintHue,
  tintSaturation,
  labelColorClass,
  isEditing,
  onOpen,
  onRemoveFolder,
}) => {
  const previewApps = folder.packages
    .map((pkg) => appMap.get(pkg))
    .filter((a): a is AppInfo => Boolean(a))
    .slice(0, 4);

  const px = Math.round(56 * scale);

  return (
    <div className={`relative flex flex-col items-center ${isEditing ? 'animate-aios-jiggle' : ''}`}>
      {isEditing && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onRemoveFolder();
          }}
          aria-label={`Disolver carpeta ${folder.name}`}
          className="absolute -top-1.5 left-1/2 -translate-x-10 z-20 w-6 h-6 rounded-full bg-white/92 dark:bg-[#23263A]/92 text-[#1F2033] dark:text-white border border-black/10 dark:border-white/20 shadow-md flex items-center justify-center hover:scale-110 transition-transform cursor-pointer"
        >
          <Minus className="w-3.5 h-3.5" strokeWidth={2.5} />
        </button>
      )}

      <button
        type="button"
        onClick={onOpen}
        className="group flex flex-col items-center gap-1.5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7779E8] rounded-2xl"
      >
        <div
          className="transition-transform duration-150 group-hover:scale-[1.05]"
          style={{ width: `${px}px`, height: `${px}px` }}
        >
          <OpticalGlassSurface
            radiusClass="rounded-[16px]"
            tintStrength="normal"
            className="w-full h-full p-1.5"
          >
            <div className="grid grid-cols-2 grid-rows-2 gap-1 w-full h-full place-items-center">
              {previewApps.length > 0 ? (
                previewApps.map((app) => (
                  <AppIconGraphic
                    key={app.packageName}
                    app={app}
                    size="mini"
                    iconStyle={iconStyle}
                    tintHue={tintHue}
                    tintSaturation={tintSaturation}
                  />
                ))
              ) : (
                <FolderOpen className="col-span-2 row-span-2 w-5 h-5 opacity-50" />
              )}
            </div>
          </OpticalGlassSurface>
        </div>

        {showLabel && (
          <span
            className={`text-[11px] leading-[13px] font-medium text-center line-clamp-2 max-w-[76px] ${labelColorClass}`}
          >
            {folder.name}
          </span>
        )}
      </button>
    </div>
  );
};

interface FolderModalProps {
  folder: FolderItem;
  appMap: Map<string, AppInfo>;
  iconStyle: IconStyle;
  tintHue: number;
  tintSaturation: number;
  onClose: () => void;
  onRename: (name: string) => void;
  onLaunchApp: (pkg: string) => void;
  onRemoveAppFromFolder: (pkg: string) => void;
  onDissolve: () => void;
}

export const FolderModal: React.FC<FolderModalProps> = ({
  folder,
  appMap,
  iconStyle,
  tintHue,
  tintSaturation,
  onClose,
  onRename,
  onLaunchApp,
  onRemoveAppFromFolder,
  onDissolve,
}) => {
  const apps = folder.packages
    .map((pkg) => appMap.get(pkg))
    .filter((a): a is AppInfo => Boolean(a));

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-5 bg-black/28 backdrop-blur-md animate-aios-fade"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`Carpeta ${folder.name}`}
    >
      <div
        className="w-full max-w-[360px] animate-aios-scale"
        onClick={(e) => e.stopPropagation()}
      >
        <OpticalGlassSurface
          radiusClass="rounded-[32px]"
          tintStrength="strong"
          className="p-6"
        >
          <div className="flex items-center gap-3 mb-5">
            <input
              type="text"
              value={folder.name}
              onChange={(e) => onRename(e.target.value)}
              aria-label="Nombre de la carpeta"
              className="flex-1 min-w-0 bg-transparent text-2xl font-semibold tracking-tight text-[#1F2033] dark:text-white border-b border-transparent focus:border-[#7779E8] focus:outline-none pb-0.5"
            />
            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar carpeta"
              className="w-10 h-10 rounded-full flex items-center justify-center text-[#1F2033]/75 dark:text-white/75 hover:bg-black/8 dark:hover:bg-white/10 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {apps.length === 0 ? (
            <p className="py-10 text-center text-sm text-[#1F2033]/60 dark:text-white/60">
              Carpeta vacía
            </p>
          ) : (
            <div className="grid grid-cols-3 gap-x-2 gap-y-5 justify-items-center">
              {apps.map((app) => (
                <div key={app.packageName} className="relative w-full">
                  <AppIcon
                    app={app}
                    onClick={() => onLaunchApp(app.packageName)}
                    onLongClick={() => onRemoveAppFromFolder(app.packageName)}
                    size="home"
                    iconStyle={iconStyle}
                    tintHue={tintHue}
                    tintSaturation={tintSaturation}
                    showLabel
                    labelColorClass="text-[#1F2033] dark:text-white"
                  />
                </div>
              ))}
            </div>
          )}

          <div className="mt-6 pt-3 border-t border-black/10 dark:border-white/12 flex items-center justify-between text-xs">
            <span className="text-[#1F2033]/55 dark:text-white/55">
              Mantén pulsado para sacar
            </span>
            <button
              type="button"
              onClick={onDissolve}
              className="px-3 py-1.5 rounded-lg font-medium text-[#7779E8] dark:text-[#A5A4FF] hover:bg-[#7779E8]/12 transition-colors cursor-pointer whitespace-nowrap"
            >
              Disolver carpeta
            </button>
          </div>
        </OpticalGlassSurface>
      </div>
    </div>
  );
};
