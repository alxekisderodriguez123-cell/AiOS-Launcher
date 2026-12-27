import React, { useRef, useCallback, useId } from 'react';
import {
  Phone,
  MessageCircle,
  Globe,
  Camera,
  Image as ImageIcon,
  Calendar,
  Clock,
  StickyNote,
  CloudSun,
  MapPin,
  Music,
  Settings,
  Mail,
  Folder,
  Calculator,
  User,
  ShoppingBag,
  Mic,
  CheckSquare,
  Compass,
  Languages,
  Heart,
  Wallet,
  Podcast,
  BookOpen,
  Layers,
  Minus,
} from 'lucide-react';
import type { AppIconKey, AppInfo, IconRemovalEffect, IconStyle } from '../model/types';

interface AppIconProps {
  app: AppInfo;
  onClick: () => void;
  onLongClick?: () => void;
  showLabel?: boolean;
  size?: 'home' | 'dock' | 'library' | 'preview' | 'mini';
  scale?: number;
  iconStyle?: IconStyle;
  tintHue?: number;
  tintSaturation?: number;
  labelColorClass?: string;
  isHidden?: boolean;
  isEditing?: boolean;
  jiggleAlt?: boolean;
  onRemove?: () => void;
  isRemoving?: boolean;
  removalEffect?: IconRemovalEffect;
  className?: string;
  draggable?: boolean;
  onDragStart?: (e: React.DragEvent) => void;
  onDragOver?: (e: React.DragEvent) => void;
  onDrop?: (e: React.DragEvent) => void;
}

const ICON_MAP: Record<AppIconKey, React.ComponentType<{ className?: string; strokeWidth?: number }>> = {
  phone: Phone,
  messages: MessageCircle,
  chrome: Globe,
  camera: Camera,
  photos: ImageIcon,
  calendar: Calendar,
  clock: Clock,
  notes: StickyNote,
  weather: CloudSun,
  maps: MapPin,
  music: Music,
  settings: Settings,
  mail: Mail,
  files: Folder,
  calculator: Calculator,
  contacts: User,
  store: ShoppingBag,
  recorder: Mic,
  reminders: CheckSquare,
  compass: Compass,
  translate: Languages,
  health: Heart,
  wallet: Wallet,
  podcasts: Podcast,
  books: BookOpen,
  shortcuts: Layers,
};

const BASE_PX: Record<NonNullable<AppIconProps['size']>, number> = {
  home: 56,
  dock: 50,
  library: 52,
  preview: 66,
  mini: 20,
};

export const AppIconGraphic: React.FC<{
  app: AppInfo;
  size?: NonNullable<AppIconProps['size']>;
  scale?: number;
  iconStyle?: IconStyle;
  tintHue?: number;
  tintSaturation?: number;
}> = ({
  app,
  size = 'home',
  scale = 1,
  iconStyle = 'default',
  tintHue = 238,
  tintSaturation = 68,
}) => {
  const IconComponent = ICON_MAP[app.iconKey];
  const uniqueId = useId().replace(/:/g, '');
  const gradientId = `aios-grad-${app.iconKey}-${uniqueId}`;
  const px = Math.round(BASE_PX[size] * (size === 'mini' ? 1 : scale));
  const glyphPx = Math.max(11, Math.round(px * 0.48));
  const radiusPx = Math.round(px * 0.27);

  let stopA = app.gradient[0];
  let stopB = app.gradient[1];
  let glyphColor = app.iconColor ?? '#FFFFFF';
  let strokeColor = 'rgba(255,255,255,0.32)';
  let showBubbleRim = false;

  if (iconStyle === 'dark') {
    stopA = '#27293B';
    stopB = '#141522';
    glyphColor = app.iconColor && app.iconColor !== '#29283D' ? app.iconColor : app.gradient[0];
    if (glyphColor.toUpperCase() === '#FFFFFF' || glyphColor.toUpperCase() === '#FFF5F0') {
      glyphColor = '#A5A4FF';
    }
    strokeColor = 'rgba(255,255,255,0.12)';
  } else if (iconStyle === 'clear') {
    stopA = 'rgba(255,255,255,0.34)';
    stopB = 'rgba(210,214,238,0.18)';
    glyphColor = '#FFFFFF';
    strokeColor = 'rgba(255,255,255,0.62)';
  } else if (iconStyle === 'bubble') {
    showBubbleRim = true;
    strokeColor = 'rgba(255,255,255,0.72)';
  } else if (iconStyle === 'tinted') {
    stopA = `hsl(${tintHue}, ${Math.round(tintSaturation * 0.35)}%, 26%)`;
    stopB = `hsl(${tintHue}, ${Math.round(tintSaturation * 0.42)}%, 14%)`;
    glyphColor = `hsl(${tintHue}, ${Math.max(40, tintSaturation)}%, 80%)`;
    strokeColor = `hsla(${tintHue}, ${tintSaturation}%, 75%, 0.42)`;
  }

  return (
    <div
      className="relative flex items-center justify-center overflow-hidden shrink-0"
      style={{
        width: `${px}px`,
        height: `${px}px`,
        borderRadius: `${radiusPx}px`,
        backdropFilter: iconStyle === 'clear' ? 'blur(12px) saturate(140%)' : undefined,
        WebkitBackdropFilter: iconStyle === 'clear' ? 'blur(12px) saturate(140%)' : undefined,
        boxShadow: showBubbleRim
          ? '0 8px 16px -6px rgba(31,32,51,0.28), inset 0 2px 3px rgba(255,255,255,0.85), inset 0 -3px 6px rgba(0,0,0,0.22)'
          : '0 6px 14px -6px rgba(31,32,51,0.22)',
      }}
    >
      <svg
        viewBox="0 0 100 100"
        className="absolute inset-0 w-full h-full"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={stopA} />
            <stop offset="100%" stopColor={stopB} />
          </linearGradient>
          <linearGradient id={`${gradientId}-sheen`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={showBubbleRim ? 'rgba(255,255,255,0.58)' : 'rgba(255,255,255,0.34)'} />
            <stop offset="46%" stopColor="rgba(255,255,255,0.04)" />
            <stop offset="100%" stopColor="rgba(0,0,0,0.1)" />
          </linearGradient>
        </defs>
        <rect x="0" y="0" width="100" height="100" rx="24" ry="24" fill={`url(#${gradientId})`} />
        <rect x="0" y="0" width="100" height="100" rx="24" ry="24" fill={`url(#${gradientId}-sheen)`} />
        {showBubbleRim && (
          <ellipse cx="50" cy="18" rx="34" ry="12" fill="rgba(255,255,255,0.34)" />
        )}
        <rect
          x="1.5"
          y="1.5"
          width="97"
          height="97"
          rx="22.5"
          ry="22.5"
          fill="none"
          stroke={strokeColor}
          strokeWidth={showBubbleRim ? 3.5 : 2}
        />
      </svg>

      <span
        className="relative z-10 flex items-center justify-center"
        style={{ color: glyphColor }}
        aria-hidden="true"
      >
        <IconComponent
          className="shrink-0"
          strokeWidth={size === 'mini' ? 2.2 : 1.85}
          {...({ width: glyphPx, height: glyphPx } as object)}
        />
      </span>
    </div>
  );
};

export const AppIcon: React.FC<AppIconProps> = ({
  app,
  onClick,
  onLongClick,
  showLabel = true,
  size = 'home',
  scale = 1,
  iconStyle = 'default',
  tintHue = 238,
  tintSaturation = 68,
  labelColorClass = 'text-[#1F2033] dark:text-[#F4F4FF]',
  isHidden = false,
  isEditing = false,
  jiggleAlt = false,
  onRemove,
  isRemoving = false,
  removalEffect = 'fade-shrink',
  className = '',
  draggable = false,
  onDragStart,
  onDragOver,
  onDrop,
}) => {
  const timerRef = useRef<number | null>(null);
  const longPressedRef = useRef(false);

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const handlePointerDown = useCallback(() => {
    if (!onLongClick || isEditing) return;
    longPressedRef.current = false;
    timerRef.current = window.setTimeout(() => {
      longPressedRef.current = true;
      onLongClick();
    }, 460);
  }, [onLongClick, isEditing]);

  const handleClick = useCallback(() => {
    if (longPressedRef.current) {
      longPressedRef.current = false;
      return;
    }
    onClick();
  }, [onClick]);

  const handleContextMenu = useCallback(
    (e: React.MouseEvent) => {
      if (!onLongClick) return;
      e.preventDefault();
      e.stopPropagation();
      clearTimer();
      onLongClick();
    },
    [clearTimer, onLongClick]
  );

  return (
    <div
      className={`relative flex flex-col items-center justify-start ${
        isRemoving ? `remove-${removalEffect}` : ''
      } ${isEditing ? (jiggleAlt ? 'animate-aios-jiggle-alt' : 'animate-aios-jiggle') : ''} ${className}`}
      draggable={draggable}
      onDragStart={onDragStart}
      onDragOver={onDragOver}
      onDrop={onDrop}
    >
      {isEditing && onRemove && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onRemove();
          }}
          aria-label={`Quitar ${app.name}`}
          className="absolute -top-1.5 left-1/2 -translate-x-10 z-20 w-6 h-6 rounded-full bg-white/92 dark:bg-[#23263A]/92 text-[#1F2033] dark:text-white border border-black/10 dark:border-white/20 shadow-md flex items-center justify-center hover:scale-110 active:scale-95 transition-transform cursor-pointer"
        >
          <Minus className="w-3.5 h-3.5" strokeWidth={2.5} />
        </button>
      )}

      <button
        type="button"
        onClick={handleClick}
        onContextMenu={handleContextMenu}
        onPointerDown={handlePointerDown}
        onPointerUp={clearTimer}
        onPointerLeave={clearTimer}
        onPointerCancel={clearTimer}
        title={app.name}
        className={`group flex flex-col items-center justify-start gap-1.5 w-full min-h-[44px] py-0.5 rounded-2xl cursor-pointer transition-transform duration-150 ease-out active:scale-92 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7779E8] ${
          isHidden ? 'opacity-50' : 'opacity-100'
        }`}
      >
        <div className="transition-transform duration-150 ease-out group-hover:scale-[1.05]">
          <AppIconGraphic
            app={app}
            size={size}
            scale={scale}
            iconStyle={iconStyle}
            tintHue={tintHue}
            tintSaturation={tintSaturation}
          />
        </div>

        {showLabel && (
          <span
            className={`text-[11px] leading-[13px] font-medium text-center line-clamp-2 max-w-[76px] break-words ${labelColorClass}`}
          >
            {app.name}
          </span>
        )}
      </button>
    </div>
  );
};
