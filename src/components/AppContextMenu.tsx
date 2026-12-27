import React, { useEffect } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  PanelBottom,
  EyeOff,
  Eye,
  Info,
  X,
} from 'lucide-react';
import type { AppInfo } from '../model/AppInfo';
import { AppIconGraphic } from './AppIcon';

interface AppContextMenuProps {
  app: AppInfo;
  isInDock: boolean;
  isHidden: boolean;
  canMoveBackward: boolean;
  canMoveForward: boolean;
  canAddToDock: boolean;
  onDismiss: () => void;
  onMoveBackward: () => void;
  onMoveForward: () => void;
  onToggleDock: () => void;
  onToggleHide: () => void;
  onInfo: () => void;
}

export const AppContextMenu: React.FC<AppContextMenuProps> = ({
  app,
  isInDock,
  isHidden,
  canMoveBackward,
  canMoveForward,
  canAddToDock,
  onDismiss,
  onMoveBackward,
  onMoveForward,
  onToggleDock,
  onToggleHide,
  onInfo,
}) => {
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onDismiss();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onDismiss]);

  const dockActionDisabled = !isInDock && !canAddToDock;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-5 bg-[#29283D]/30 backdrop-blur-sm animate-aios-fade"
      onClick={onDismiss}
      role="dialog"
      aria-modal="true"
      aria-labelledby="context-menu-title"
    >
      <div
        className="w-full max-w-[320px] rounded-[28px] bg-[#F7F6FC]/95 backdrop-blur-xl shadow-[0_24px_60px_-16px_rgba(41,40,61,0.28)] border border-white/80 p-5 text-[#29283D] animate-aios-scale"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3.5 pb-4">
          <AppIconGraphic app={app} size="dock" />
          <div className="min-w-0 flex-1">
            <h2
              id="context-menu-title"
              className="text-[19px] font-semibold leading-tight text-[#242438] truncate"
            >
              {app.name}
            </h2>
            <p className="text-xs text-[#29283D]/55 truncate mt-0.5">
              {app.category} · {isHidden ? 'Oculta' : isInDock ? 'En el dock' : 'En escritorio'}
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-0.5">
          <MenuAction
            icon={<ArrowLeft className="w-[18px] h-[18px]" />}
            text="Mover antes"
            onClick={onMoveBackward}
            disabled={!canMoveBackward}
          />
          <MenuAction
            icon={<ArrowRight className="w-[18px] h-[18px]" />}
            text="Mover después"
            onClick={onMoveForward}
            disabled={!canMoveForward}
          />

          <div className="my-2 h-px bg-[#29283D]/10" />

          <MenuAction
            icon={<PanelBottom className="w-[18px] h-[18px]" />}
            text={isInDock ? 'Quitar del dock' : 'Añadir al dock'}
            subtitle={dockActionDisabled ? 'Máx. 4 en dock' : undefined}
            onClick={onToggleDock}
            disabled={dockActionDisabled}
          />
          <MenuAction
            icon={isHidden ? <Eye className="w-[18px] h-[18px]" /> : <EyeOff className="w-[18px] h-[18px]" />}
            text={isHidden ? 'Mostrar aplicación' : 'Ocultar aplicación'}
            onClick={onToggleHide}
          />

          <div className="my-2 h-px bg-[#29283D]/10" />

          <MenuAction
            icon={<Info className="w-[18px] h-[18px]" />}
            text="Información de aplicación"
            onClick={onInfo}
          />
        </div>

        <div className="mt-4 flex justify-end">
          <button
            type="button"
            onClick={onDismiss}
            className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] rounded-xl text-sm font-medium text-[#7779E8] hover:bg-[#7779E8]/10 transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7779E8]"
          >
            <X className="w-4 h-4" />
            <span>Cerrar</span>
          </button>
        </div>
      </div>
    </div>
  );
};

interface MenuActionProps {
  icon: React.ReactNode;
  text: string;
  subtitle?: string;
  onClick: () => void;
  disabled?: boolean;
}

const MenuAction: React.FC<MenuActionProps> = ({
  icon,
  text,
  subtitle,
  onClick,
  disabled = false,
}) => {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="w-full min-h-[44px] px-3 py-2 rounded-xl flex items-center gap-3 text-left text-sm font-medium text-[#242438] hover:bg-[#7779E8]/10 active:bg-[#7779E8]/18 disabled:opacity-40 disabled:hover:bg-transparent disabled:cursor-not-allowed transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7779E8]"
    >
      <span className="text-[#7779E8] shrink-0">{icon}</span>
      <span className="flex-1 truncate">{text}</span>
      {subtitle && (
        <span className="text-[11px] text-[#29283D]/45 shrink-0 whitespace-nowrap">
          {subtitle}
        </span>
      )}
    </button>
  );
};
