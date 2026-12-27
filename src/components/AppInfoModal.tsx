import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import type { AppInfo, IconStyle } from '../model/types';
import { OpticalGlassSurface } from '../optical/OpticalGlassSurface';
import { AppIconGraphic } from './AppIcon';

interface AppInfoModalProps {
  app: AppInfo;
  isInDock: boolean;
  isHidden: boolean;
  iconStyle: IconStyle;
  tintHue: number;
  tintSaturation: number;
  onClose: () => void;
}

export const AppInfoModal: React.FC<AppInfoModalProps> = ({
  app,
  isInDock,
  isHidden,
  iconStyle,
  tintHue,
  tintSaturation,
  onClose,
}) => {
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose]);

  const locationLabel = isHidden
    ? 'Oculta del escritorio'
    : isInDock
      ? 'Dock inferior'
      : 'Pantalla de inicio';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-5 bg-black/26 backdrop-blur-sm animate-aios-fade"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="app-info-title"
    >
      <div
        className="w-full max-w-[340px] animate-aios-scale"
        onClick={(e) => e.stopPropagation()}
      >
        <OpticalGlassSurface
          radiusClass="rounded-[30px]"
          tintStrength="strong"
          className="p-6 text-[#1F2033] dark:text-[#F4F4FF]"
        >
          <div className="flex flex-col items-center text-center pb-5">
            <div className="mb-3.5">
              <AppIconGraphic
                app={app}
                size="preview"
                iconStyle={iconStyle}
                tintHue={tintHue}
                tintSaturation={tintSaturation}
              />
            </div>
            <h2 id="app-info-title" className="text-xl font-semibold">
              {app.name}
            </h2>
            <p className="text-xs opacity-60 mt-1">
              Versión {app.version} · {app.category}
            </p>
            <p className="text-sm opacity-80 mt-3 leading-relaxed">
              {app.description}
            </p>
          </div>

          <div className="border-t border-black/10 dark:border-white/12 pt-4 space-y-2.5 text-sm">
            <div className="flex items-center justify-between gap-4">
              <span className="opacity-55 shrink-0">Paquete</span>
              <span className="font-mono text-xs truncate">{app.packageName}</span>
            </div>
            <div className="flex items-center justify-between gap-4">
              <span className="opacity-55 shrink-0">Ubicación</span>
              <span className="text-right">{locationLabel}</span>
            </div>
          </div>

          <div className="mt-5 flex justify-end">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] rounded-xl text-sm font-medium text-white bg-[#7779E8] hover:bg-[#6668d9] transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
              <span>Cerrar</span>
            </button>
          </div>
        </OpticalGlassSurface>
      </div>
    </div>
  );
};
