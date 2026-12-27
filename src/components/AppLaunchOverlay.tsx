import React, { useEffect } from 'react';
import { ArrowLeft } from 'lucide-react';
import type { AppInfo, IconStyle } from '../model/types';
import { OpticalGlassSurface } from '../optical/OpticalGlassSurface';
import { AppIconGraphic } from './AppIcon';

interface AppLaunchOverlayProps {
  app: AppInfo;
  iconStyle: IconStyle;
  tintHue: number;
  tintSaturation: number;
  onClose: () => void;
}

export const AppLaunchOverlay: React.FC<AppLaunchOverlayProps> = ({
  app,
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

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/24 backdrop-blur-xl animate-aios-fade"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="launch-app-title"
    >
      <div
        className="w-full max-w-[340px] animate-aios-scale"
        onClick={(e) => e.stopPropagation()}
      >
        <OpticalGlassSurface
          radiusClass="rounded-[34px]"
          tintStrength="strong"
          className="p-8 flex flex-col items-center text-center text-[#1F2033] dark:text-[#F4F4FF]"
        >
          <div className="mb-5">
            <AppIconGraphic
              app={app}
              size="preview"
              scale={1.12}
              iconStyle={iconStyle}
              tintHue={tintHue}
              tintSaturation={tintSaturation}
            />
          </div>
          <h2 id="launch-app-title" className="text-2xl font-semibold tracking-tight">
            {app.name}
          </h2>
          <p className="font-mono text-xs opacity-50 mt-1.5 break-all">
            {app.packageName}
          </p>
          <p className="text-sm opacity-75 mt-4 leading-relaxed">
            Vista web de demostración de apertura. En Android, AiOS Launcher lanza esta app mediante su <span className="font-mono text-xs">Intent</span> nativo.
          </p>
          <button
            type="button"
            onClick={onClose}
            className="mt-7 inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] rounded-2xl text-sm font-medium text-white bg-[#7779E8] hover:bg-[#6668d9] active:scale-[0.98] transition-all cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Volver al inicio</span>
          </button>
        </OpticalGlassSurface>
      </div>
    </div>
  );
};
