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
} from 'lucide-react';
import type { AppIconKey, AppInfo } from '../model/AppInfo';

interface AppIconProps {
  app: AppInfo;
  onClick: () => void;
  onLongClick?: () => void;
  showLabel?: boolean;
  size?: 'home' | 'dock' | 'library' | 'preview';
  labelColorClass?: string;
  isHidden?: boolean;
  className?: string;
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

const SIZE_CLASSES: Record<NonNullable<AppIconProps['size']>, string> = {
  home: 'w-[57px] h-[57px]',
  dock: 'w-[51px] h-[51px]',
  library: 'w-[53px] h-[53px]',
  preview: 'w-[68px] h-[68px]',
};

const GLYPH_SIZE_CLASSES: Record<NonNullable<AppIconProps['size']>, string> = {
  home: 'w-7 h-7',
  dock: 'w-6 h-6',
  library: 'w-[26px] h-[26px]',
  preview: 'w-8 h-8',
};

export const AppIconGraphic: React.FC<{
  app: AppInfo;
  size?: NonNullable<AppIconProps['size']>;
}> = ({ app, size = 'home' }) => {
  const IconComponent = ICON_MAP[app.iconKey];
  const uniqueId = useId().replace(/:/g, '');
  const gradientId = `aios-grad-${app.iconKey}-${uniqueId}`;
  const isDarkGlyph =
    app.iconColor !== undefined &&
    ['#29283D', '#4A3800'].includes(app.iconColor.toUpperCase());

  return (
    <div
      className={`relative ${SIZE_CLASSES[size]} flex items-center justify-center rounded-[16px] overflow-hidden shrink-0`}
    >
      <svg
        viewBox="0 0 100 100"
        className="absolute inset-0 w-full h-full"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={app.gradient[0]} />
            <stop offset="100%" stopColor={app.gradient[1]} />
          </linearGradient>
          <linearGradient id={`${gradientId}-sheen`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="rgba(255,255,255,0.34)" />
            <stop offset="48%" stopColor="rgba(255,255,255,0.04)" />
            <stop offset="100%" stopColor="rgba(0,0,0,0.08)" />
          </linearGradient>
        </defs>
        <rect
          x="0"
          y="0"
          width="100"
          height="100"
          rx="23"
          ry="23"
          fill={`url(#${gradientId})`}
        />
        <rect
          x="0"
          y="0"
          width="100"
          height="100"
          rx="23"
          ry="23"
          fill={`url(#${gradientId}-sheen)`}
        />
        <rect
          x="1.5"
          y="1.5"
          width="97"
          height="97"
          rx="21.5"
          ry="21.5"
          fill="none"
          stroke={isDarkGlyph ? 'rgba(41,40,61,0.1)' : 'rgba(255,255,255,0.28)'}
          strokeWidth="2"
        />
      </svg>
      <span
        className="relative z-10 flex items-center justify-center"
        aria-hidden="true"
      >
        <IconComponent
          className={`${GLYPH_SIZE_CLASSES[size]} ${
            app.iconColor
              ? app.iconColor === '#3B6EF5'
                ? 'text-[#3B6EF5]'
                : app.iconColor === '#29283D'
                  ? 'text-[#29283D]'
                  : app.iconColor === '#7779E8'
                    ? 'text-[#7779E8]'
                    : app.iconColor === '#E04F5F'
                      ? 'text-[#E04F5F]'
                      : app.iconColor === '#4A3800'
                        ? 'text-[#4A3800]'
                        : app.iconColor === '#FFA74F'
                          ? 'text-[#FFA74F]'
                          : app.iconColor === '#FF6B6B'
                            ? 'text-[#FF6B6B]'
                            : app.iconColor === '#F04E6E'
                              ? 'text-[#F04E6E]'
                              : app.iconColor === '#A5A4FF'
                                ? 'text-[#A5A4FF]'
                                : 'text-white'
              : 'text-white'
          }`}
          strokeWidth={1.85}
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
  labelColorClass = 'text-[#29283D]',
  isHidden = false,
  className = '',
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
    if (!onLongClick) return;
    longPressedRef.current = false;
    timerRef.current = window.setTimeout(() => {
      longPressedRef.current = true;
      onLongClick();
    }, 480);
  }, [onLongClick]);

  const handlePointerUpOrLeave = useCallback(() => {
    clearTimer();
  }, [clearTimer]);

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
      clearTimer();
      onLongClick();
    },
    [clearTimer, onLongClick]
  );

  return (
    <button
      type="button"
      onClick={handleClick}
      onContextMenu={handleContextMenu}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUpOrLeave}
      onPointerLeave={handlePointerUpOrLeave}
      onPointerCancel={handlePointerUpOrLeave}
      title={`${app.name}${onLongClick ? ' (mantén pulsado o clic derecho para opciones)' : ''}`}
      className={`group flex flex-col items-center justify-start gap-1.5 w-full min-h-[44px] py-0.5 rounded-2xl cursor-pointer transition-transform duration-150 ease-out active:scale-92 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7779E8] focus-visible:ring-offset-2 focus-visible:ring-offset-transparent ${
        isHidden ? 'opacity-55' : 'opacity-100'
      } ${className}`}
    >
      <div className="transition-transform duration-150 ease-out group-hover:scale-[1.04] drop-shadow-[0_6px_12px_rgba(41,40,61,0.16)]">
        <AppIconGraphic app={app} size={size} />
      </div>

      {showLabel && (
        <span
          className={`text-[11px] leading-[13px] font-medium text-center line-clamp-2 max-w-[76px] break-words ${labelColorClass}`}
        >
          {app.name}
        </span>
      )}
    </button>
  );
};
