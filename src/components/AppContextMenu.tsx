import React, { useEffect } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  PanelBottom,
  EyeOff,
  Eye,
  Info,
  X,
  FolderPlus,
  LayoutGrid,
} from 'lucide-react';
import type { AppInfo, IconStyle } from '../model/types';
import { OpticalGlassSurface } from '../optical/OpticalGlassSurface';
import { AppIconGraphic } from './AppIcon';

interface AppContextMenuProps {
  app: AppInfo;
  isInDock: boolean;
  isHidden: boolean;
  canMoveBackward: boolean;
  canMoveForward: boolean;
  canAddToDock: boolean;
  dockMaxSlots: number;
  iconStyle: IconStyle;
  tintHue: number;
  tintSaturation: number;
  onDismiss: () => void;
  onMoveBackward: () => void;
  onMoveForward: () => void;
  onToggleDock: () => void;
  onToggleHide: () => void;
  onAddToFolder: () => void;
  onEnterEditMode: () => void;
  onInfo: () => void;
}

export const AppContextMenu: React.FC<AppContextMenuProps> = ({
  app,
  isInDock,
  isHidden,
  canMoveBackward,
  canMoveForward,
  canAddToDock,
  dockMaxSlots,
  iconStyle,
  tintHue,
  tintSaturation,
  onDismiss,
  onMoveBackward,
  onMoveForward,
  onToggleDock,
  onToggleHide,
  onAddToFolder,
  onEnterEditMode,
  onInfo,
}) => {
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onDismiss();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onDismiss]);

  const dockActionDisabled = !isInDock && !canAddToDock;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-5 bg-black/26 backdrop-blur-sm animate-aios-fade"
      onClick={onDismiss}
      role="dialog"
      aria-modal="true"
      aria-labelledby="context-menu-title"
    >
      <div
        className="w-full max-w-[328px] animate-aios-scale"
        onClick={(e) => e.stopPropagation()}
      >
        <OpticalGlassSurface
          radiusClass="rounded-[30px]"
          tintStrength="strong"
          className="p-5 text-[#1F2033] dark:text-[#F4F4FF]"
        >
          <div className="flex items-center gap-3.5 pb-4">
            <AppIconGraphic
              app={app}
              size="dock"
              iconStyle={iconStyle}
              tintHue={tintHue}
              tintSaturation={tintSaturation}
            />
            <div className="min-w-0 flex-1">
              <h2
                id="context-menu-title"
                className="text-[19px] font-semibold leading-tight truncate"
              >
                {app.name}
              </h2>
              <p className="text-xs opacity-60 truncate mt-0.5">
                {app.category} · {isHidden ? 'Oculta' : isInDock ? 'En dock' : 'Escritorio'}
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
            <MenuAction
              icon={<FolderPlus className="w-[18px] h-[18px]" />}
              text="Agrupar en carpeta"
              onClick={onAddToFolder}
            />

            <div className="my-1.5 h-px bg-black/10 dark:bg-white/12" />

            <MenuAction
              icon={<PanelBottom className="w-[18px] h-[18px]" />}
              text={isInDock ? 'Quitar del dock' : 'Añadir al dock'}
              subtitle={dockActionDisabled ? `Máx. ${dockMaxSlots}` : undefined}
              onClick={onToggleDock}
              disabled={dockActionDisabled}
            />
            <MenuAction
              icon={<LayoutGrid className="w-[18px] h-[18px]" />}
              text="Editar pantalla de inicio"
              onClick={onEnterEditMode}
            />
            <MenuAction
              icon={isHidden ? <Eye className="w-[18px] h-[18px]" /> : <EyeOff className="w-[18px] h-[18px]" />}
              text={isHidden ? 'Mostrar aplicación' : 'Ocultar aplicación'}
              onClick={onToggleHide}
            />

            <div className="my-1.5 h-px bg-black/10 dark:bg-white/12" />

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
              className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] rounded-xl text-sm font-medium text-[#7779E8] dark:text-[#A5A4FF] hover:bg-[#7779E8]/12 transition-colors cursor-pointer"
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
}) => (
  <button
    type="button"
    onClick={onClick}
    disabled={disabled}
    className="w-full min-h-[42px] px-3 py-1.5 rounded-xl flex items-center gap-3 text-left text-sm font-medium hover:bg-[#7779E8]/12 active:bg-[#7779E8]/20 disabled:opacity-40 disabled:hover:bg-transparent disabled:cursor-not-allowed transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7779E8]"
  >
    <span className="text-[#7779E8] dark:text-[#A5A4FF] shrink-0">{icon}</span>
    <span className="flex-1 truncate">{text}</span>
    {subtitle && <span className="text-[11px] opacity-50 shrink-0">{subtitle}</span>}
  </button>
);
