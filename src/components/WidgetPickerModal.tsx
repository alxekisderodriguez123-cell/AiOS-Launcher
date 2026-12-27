import React from 'react';
import { Clock, Calendar, BatteryCharging, LayoutGrid, X, Plus } from 'lucide-react';
import type { WidgetKind, WidgetSize } from '../model/types';
import { OpticalGlassSurface } from '../optical/OpticalGlassSurface';

interface WidgetPickerModalProps {
  onAddWidget: (kind: WidgetKind, size: WidgetSize) => void;
  onClose: () => void;
}

const WIDGET_CATALOG: Array<{
  kind: WidgetKind;
  size: WidgetSize;
  title: string;
  subtitle: string;
  icon: React.ReactNode;
}> = [
  {
    kind: 'clock',
    size: 'medium',
    title: 'Reloj',
    subtitle: 'Hora local y fecha en vivo',
    icon: <Clock className="w-5 h-5" />,
  },
  {
    kind: 'calendar',
    size: 'large',
    title: 'Calendario',
    subtitle: 'Vista mensual con día actual',
    icon: <Calendar className="w-5 h-5" />,
  },
  {
    kind: 'battery',
    size: 'small',
    title: 'Energía',
    subtitle: 'Lectura real si el navegador la expone',
    icon: <BatteryCharging className="w-5 h-5" />,
  },
  {
    kind: 'quick-apps',
    size: 'medium',
    title: 'Acceso directo',
    subtitle: 'Atajo compacto a 4 apps',
    icon: <LayoutGrid className="w-5 h-5" />,
  },
];

export const WidgetPickerModal: React.FC<WidgetPickerModalProps> = ({
  onAddWidget,
  onClose,
}) => {
  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 bg-black/28 backdrop-blur-md animate-aios-fade"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Añadir widget"
    >
      <div
        className="w-full max-w-[440px] animate-aios-slide-up"
        onClick={(e) => e.stopPropagation()}
      >
        <OpticalGlassSurface
          radiusClass="rounded-[30px]"
          tintStrength="strong"
          className="p-5 text-[#1F2033] dark:text-[#F4F4FF]"
        >
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-lg font-semibold tracking-tight">Añadir widget</h2>
              <p className="text-xs opacity-60">
                Superficies modulares con cristal óptico
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar selector de widgets"
              className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-black/8 dark:hover:bg-white/12 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {WIDGET_CATALOG.map((item) => (
              <button
                key={item.kind}
                type="button"
                onClick={() => {
                  onAddWidget(item.kind, item.size);
                  onClose();
                }}
                className="p-3.5 rounded-2xl bg-black/[0.04] dark:bg-white/[0.08] hover:bg-[#7779E8]/16 border border-black/6 dark:border-white/10 text-left flex items-start gap-3 transition-colors cursor-pointer"
              >
                <span className="w-9 h-9 rounded-xl bg-[#7779E8]/16 text-[#7779E8] dark:text-[#A5A4FF] flex items-center justify-center shrink-0">
                  {item.icon}
                </span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold flex items-center justify-between gap-2">
                    <span className="truncate">{item.title}</span>
                    <Plus className="w-3.5 h-3.5 opacity-60 shrink-0" />
                  </p>
                  <p className="text-[11px] opacity-60 mt-0.5 leading-snug">
                    {item.subtitle}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </OpticalGlassSurface>
      </div>
    </div>
  );
};
