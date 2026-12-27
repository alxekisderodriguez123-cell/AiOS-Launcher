import React, { useEffect } from 'react';
import { ArrowLeft } from 'lucide-react';
import type { AppInfo } from '../model/AppInfo';
import { AppIconGraphic } from './AppIcon';

interface AppLaunchOverlayProps {
  app: AppInfo;
  onClose: () => void;
}

export const AppLaunchOverlay: React.FC<AppLaunchOverlayProps> = ({
  app,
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
      className="fixed inset-0 z-50 flex flex-col items-center justify-center p-6 aios-library-bg animate-aios-fade"
      role="dialog"
      aria-modal="true"
      aria-labelledby="launch-app-title"
    >
      <div className="w-full max-w-[340px] flex flex-col items-center text-center animate-aios-scale">
        <div className="drop-shadow-[0_14px_26px_rgba(41,40,61,0.2)] mb-5">
          <AppIconGraphic app={app} size="preview" />
        </div>
        <h2
          id="launch-app-title"
          className="text-2xl font-semibold text-[#29283D] tracking-tight"
        >
          {app.name}
        </h2>
        <p className="font-mono text-xs text-[#29283D]/50 mt-1.5 break-all">
          {app.packageName}
        </p>
        <p className="text-sm text-[#29283D]/70 mt-4 leading-relaxed">
          En Android, AiOS Launcher iniciaría esta aplicación directamente mediante el sistema.
        </p>
        <button
          type="button"
          onClick={onClose}
          className="mt-7 inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] rounded-2xl text-sm font-medium text-white bg-[#7779E8] hover:bg-[#6668d9] active:scale-[0.98] transition-all cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7779E8] focus-visible:ring-offset-2"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Volver al inicio</span>
        </button>
      </div>
    </div>
  );
};
