import React, { useEffect, useMemo, useState } from 'react';
import { Minus, Maximize2, BatteryCharging, Battery, Zap } from 'lucide-react';
import type { AppInfo, IconStyle, WidgetItem } from '../model/types';
import { OpticalGlassSurface } from '../optical/OpticalGlassSurface';
import { AppIconGraphic } from './AppIcon';

interface BatterySnapshot {
  supported: boolean;
  level: number | null;
  charging: boolean;
}

interface NavigatorWithBattery extends Navigator {
  getBattery?: () => Promise<{
    level: number;
    charging: boolean;
    addEventListener: (name: string, fn: () => void) => void;
    removeEventListener: (name: string, fn: () => void) => void;
  }>;
}

function useDeviceBattery(): BatterySnapshot {
  const [battery, setBattery] = useState<BatterySnapshot>({
    supported: false,
    level: null,
    charging: false,
  });

  useEffect(() => {
    const nav = navigator as NavigatorWithBattery;
    if (typeof nav.getBattery !== 'function') return;

    let mounted = true;
    let manager: Awaited<ReturnType<NonNullable<NavigatorWithBattery['getBattery']>>> | null = null;

    const update = () => {
      if (!mounted || !manager) return;
      setBattery({
        supported: true,
        level: Math.round(manager.level * 100),
        charging: manager.charging,
      });
    };

    nav
      .getBattery()
      .then((bm) => {
        if (!mounted) return;
        manager = bm;
        update();
        bm.addEventListener('levelchange', update);
        bm.addEventListener('chargingchange', update);
      })
      .catch(() => {
        // Keep unsupported state cleanly
      });

    return () => {
      mounted = false;
      if (manager) {
        manager.removeEventListener('levelchange', update);
        manager.removeEventListener('chargingchange', update);
      }
    };
  }, []);

  return battery;
}

interface WidgetCardProps {
  widget: WidgetItem;
  now: Date;
  quickApps: AppInfo[];
  iconStyle: IconStyle;
  tintHue: number;
  tintSaturation: number;
  isEditing: boolean;
  onLaunchApp: (pkg: string) => void;
  onCycleSize: () => void;
  onRemove: () => void;
}

export const WidgetCard: React.FC<WidgetCardProps> = ({
  widget,
  now,
  quickApps,
  iconStyle,
  tintHue,
  tintSaturation,
  isEditing,
  onLaunchApp,
  onCycleSize,
  onRemove,
}) => {
  const battery = useDeviceBattery();

  const spanClass =
    widget.size === 'large'
      ? 'col-span-full'
      : widget.size === 'medium'
        ? 'col-span-2'
        : 'col-span-2';

  const heightClass =
    widget.size === 'large'
      ? 'min-h-[146px]'
      : widget.size === 'medium'
        ? 'min-h-[128px]'
        : 'min-h-[118px]';

  const monthDays = useMemo(() => {
    const year = now.getFullYear();
    const month = now.getMonth();
    const first = new Date(year, month, 1);
    const startWeekday = (first.getDay() + 6) % 7; // Monday = 0
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const cells: Array<number | null> = Array(startWeekday).fill(null);
    for (let d = 1; d <= daysInMonth; d++) cells.push(d);
    return cells;
  }, [now]);

  const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(
    now.getMinutes()
  ).padStart(2, '0')}`;

  const dateLabel = new Intl.DateTimeFormat('es-ES', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  }).format(now);

  const monthLabel = new Intl.DateTimeFormat('es-ES', {
    month: 'long',
  }).format(now);

  return (
    <div
      className={`relative ${spanClass} ${heightClass} ${
        isEditing ? 'animate-aios-jiggle' : ''
      }`}
    >
      {isEditing && (
        <div className="absolute -top-2 -right-1 z-20 flex items-center gap-1.5">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onCycleSize();
            }}
            aria-label="Cambiar tamaño del widget"
            title="Cambiar tamaño"
            className="w-6 h-6 rounded-full bg-white/95 dark:bg-[#23263A]/95 text-[#7779E8] border border-black/10 dark:border-white/20 shadow-md flex items-center justify-center hover:scale-110 transition-transform cursor-pointer"
          >
            <Maximize2 className="w-3 h-3" strokeWidth={2.4} />
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onRemove();
            }}
            aria-label="Quitar widget"
            title="Quitar widget"
            className="w-6 h-6 rounded-full bg-white/95 dark:bg-[#23263A]/95 text-[#1F2033] dark:text-white border border-black/10 dark:border-white/20 shadow-md flex items-center justify-center hover:scale-110 transition-transform cursor-pointer"
          >
            <Minus className="w-3.5 h-3.5" strokeWidth={2.5} />
          </button>
        </div>
      )}

      <OpticalGlassSurface
        radiusClass="rounded-[26px]"
        tintStrength="normal"
        className="w-full h-full p-4"
      >
        {widget.kind === 'clock' && (
          <div className="h-full flex flex-col justify-between">
            <div className="flex items-center justify-between gap-2 text-xs font-medium text-[#1F2033]/65 dark:text-white/65 capitalize">
              <span className="truncate">{dateLabel}</span>
              <span className="tabular-nums opacity-75">
                {String(now.getSeconds()).padStart(2, '0')}s
              </span>
            </div>
            <div
              className={`${
                widget.size === 'large' ? 'text-[56px]' : 'text-[42px]'
              } font-light leading-none tracking-[-0.05em] text-[#1F2033] dark:text-white tabular-nums`}
            >
              {timeStr}
            </div>
          </div>
        )}

        {widget.kind === 'calendar' && (
          <div className="h-full flex flex-col justify-between">
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-[11px] font-semibold tracking-wider uppercase text-[#7779E8] dark:text-[#A5A4FF] truncate">
                {monthLabel}
              </span>
              <span className="text-lg font-semibold leading-none text-[#1F2033] dark:text-white tabular-nums">
                {now.getDate()}
              </span>
            </div>

            {widget.size === 'large' ? (
              <div className="grid grid-cols-7 gap-y-0.5 text-center mt-2">
                {['L', 'M', 'X', 'J', 'V', 'S', 'D'].map((d) => (
                  <span key={d} className="text-[10px] font-semibold opacity-50">
                    {d}
                  </span>
                ))}
                {monthDays.map((day, idx) => (
                  <span
                    key={`d-${idx}`}
                    className={`text-[11px] tabular-nums leading-[18px] rounded-full mx-auto w-[18px] h-[18px] flex items-center justify-center ${
                      day === now.getDate()
                        ? 'bg-[#7779E8] text-white font-semibold'
                        : 'text-[#1F2033]/85 dark:text-white/85'
                    }`}
                  >
                    {day ?? ''}
                  </span>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-7 gap-0.5 text-center mt-1.5">
                {['L', 'M', 'X', 'J', 'V', 'S', 'D'].map((d) => (
                  <span key={d} className="text-[9px] font-semibold opacity-45">
                    {d}
                  </span>
                ))}
                {monthDays.slice(0, 21).map((day, idx) => (
                  <span
                    key={`c-${idx}`}
                    className={`text-[9.5px] tabular-nums leading-[14px] rounded-full mx-auto w-[14px] h-[14px] flex items-center justify-center ${
                      day === now.getDate()
                        ? 'bg-[#7779E8] text-white font-semibold'
                        : 'text-[#1F2033]/80 dark:text-white/80'
                    }`}
                  >
                    {day ?? ''}
                  </span>
                ))}
              </div>
            )}
          </div>
        )}

        {widget.kind === 'battery' && (
          <div className="h-full flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold tracking-wide text-[#1F2033]/60 dark:text-white/60">
                Energía
              </span>
              {battery.charging ? (
                <BatteryCharging className="w-4 h-4 text-[#28B84A]" />
              ) : (
                <Battery className="w-4 h-4 text-[#7779E8] dark:text-[#A5A4FF]" />
              )}
            </div>

            {battery.supported && battery.level !== null ? (
              <div className="flex items-end justify-between gap-2">
                <div>
                  <span className="text-[36px] font-light leading-none tracking-tight text-[#1F2033] dark:text-white tabular-nums">
                    {battery.level}%
                  </span>
                  <p className="text-[11px] text-[#1F2033]/60 dark:text-white/60 mt-1 flex items-center gap-1">
                    {battery.charging ? (
                      <>
                        <Zap className="w-3 h-3 text-[#28B84A]" /> Cargando
                      </>
                    ) : (
                      'En batería'
                    )}
                  </p>
                </div>
                <svg viewBox="0 0 44 44" className="w-11 h-11 shrink-0 -rotate-90" aria-hidden="true">
                  <circle
                    cx="22"
                    cy="22"
                    r="17"
                    fill="none"
                    stroke="rgba(119,121,232,0.2)"
                    strokeWidth="4.5"
                  />
                  <circle
                    cx="22"
                    cy="22"
                    r="17"
                    fill="none"
                    stroke={battery.charging ? '#28B84A' : '#7779E8'}
                    strokeWidth="4.5"
                    strokeLinecap="round"
                    strokeDasharray={`${(battery.level / 100) * 106.8} 106.8`}
                  />
                </svg>
              </div>
            ) : (
              <div>
                <p className="text-sm font-medium text-[#1F2033] dark:text-white">
                  Sensor no expuesto
                </p>
                <p className="text-[11px] text-[#1F2033]/60 dark:text-white/60 mt-0.5 leading-snug">
                  En Android usa AppWidgetHost real.
                </p>
              </div>
            )}
          </div>
        )}

        {widget.kind === 'quick-apps' && (
          <div className="h-full flex flex-col justify-between">
            <span className="text-[11px] font-semibold tracking-wide text-[#1F2033]/60 dark:text-white/60">
              Acceso directo
            </span>
            <div className="grid grid-cols-4 gap-2 place-items-center mt-1">
              {quickApps.slice(0, widget.size === 'large' ? 4 : 4).map((app) => (
                <button
                  key={app.packageName}
                  type="button"
                  onClick={() => onLaunchApp(app.packageName)}
                  title={app.name}
                  className="transition-transform hover:scale-108 active:scale-95 cursor-pointer rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7779E8]"
                >
                  <AppIconGraphic
                    app={app}
                    size="home"
                    scale={widget.size === 'large' ? 0.86 : 0.68}
                    iconStyle={iconStyle}
                    tintHue={tintHue}
                    tintSaturation={tintSaturation}
                  />
                </button>
              ))}
            </div>
          </div>
        )}
      </OpticalGlassSurface>
    </div>
  );
};
