import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import type { AppInfo } from '../model/AppInfo';
import { AppIconGraphic } from './AppIcon';

interface AppInfoModalProps {
  app: AppInfo;
  isInDock: boolean;
  isHidden: boolean;
  onClose: () => void;
}

export const AppInfoModal: React.FC<AppInfoModalProps> = ({
  app,
  isInDock,
  isHidden,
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
      className="fixed inset-0 z-50 flex items-center justify-center p-5 bg-[#29283D]/30 backdrop-blur-sm animate-aios-fade"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="app-info-title"
    >
      <div
        className="w-full max-w-[340px] rounded-[28px] bg-[#F7F6FC]/95 backdrop-blur-xl shadow-[0_24px_60px_-16px_rgba(41,40,61,0.28)] border border-white/80 p-6 text-[#29283D] animate-aios-scale"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex flex-col items-center text-center pb-5">
          <div className="drop-shadow-[0_10px_18px_rgba(41,40,61,0.16)] mb-3.5">
            <AppIconGraphic app={app} size="preview" />
          </div>
          <h2 id="app-info-title" className="text-xl font-semibold text-[#242438]">
            {app.name}
          </h2>
          <p className="text-xs text-[#29283D]/55 mt-1">
            Versión {app.version} · {app.category}
          </p>
          <p className="text-sm text-[#29283D]/75 mt-3 leading-relaxed">
            {app.description}
          </p>
        </div>

        <div className="border-t border-[#29283D]/10 pt-4 space-y-2.5 text-sm">
          <div className="flex items-center justify-between gap-4">
            <span className="text-[#29283D]/55 shrink-0">Paquete</span>
            <span className="font-mono text-xs text-[#242438] truncate">
              {app.packageName}
            </span>
          </div>
          <div className="flex items-center justify-between gap-4">
            <span className="text-[#29283D]/55 shrink-0">Ubicación</span>
            <span className="text-[#242438] text-right">{locationLabel}</span>
          </div>
        </div>

        <div className="mt-5 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] rounded-xl text-sm font-medium text-white bg-[#7779E8] hover:bg-[#6668d9] transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7779E8] focus-visible:ring-offset-2"
          >
            <X className="w-4 h-4" />
            <span>Cerrar</span>
          </button>
        </div>
      </div>
    </div>
  );
};
