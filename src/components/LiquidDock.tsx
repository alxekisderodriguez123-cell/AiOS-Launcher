import React from 'react';
import type { AppInfo, IconStyle } from '../model/types';
import { OpticalGlassSurface } from '../optical/OpticalGlassSurface';
import { AppIcon } from './AppIcon';

interface LiquidDockProps {
  apps: AppInfo[];
  maxSlots: 3 | 4 | 5;
  iconStyle: IconStyle;
  tintHue: number;
  tintSaturation: number;
  isEditing: boolean;
  onLaunch: (packageName: string) => void;
  onLongClick: (packageName: string) => void;
  onRemoveFromDock: (packageName: string) => void;
}

export const LiquidDock: React.FC<LiquidDockProps> = ({
  apps,
  maxSlots,
  iconStyle,
  tintHue,
  tintSaturation,
  isEditing,
  onLaunch,
  onLongClick,
  onRemoveFromDock,
}) => {
  const slots = Array.from({ length: maxSlots }, (_, i) => i);
  const colsClass =
    maxSlots === 3 ? 'grid-cols-3' : maxSlots === 5 ? 'grid-cols-5' : 'grid-cols-4';

  return (
    <OpticalGlassSurface
      radiusClass="rounded-[32px]"
      tintStrength="normal"
      role="toolbar"
      ariaLabel="Dock de aplicaciones"
      className="w-full px-3 py-3"
    >
      <div className={`grid ${colsClass} items-center justify-items-center gap-1`}>
        {slots.map((index) => {
          const app = apps[index];
          if (app) {
            return (
              <AppIcon
                key={app.packageName}
                app={app}
                onClick={() => onLaunch(app.packageName)}
                onLongClick={() => onLongClick(app.packageName)}
                showLabel={false}
                size="dock"
                iconStyle={iconStyle}
                tintHue={tintHue}
                tintSaturation={tintSaturation}
                isEditing={isEditing}
                jiggleAlt={index % 2 === 1}
                onRemove={() => onRemoveFromDock(app.packageName)}
              />
            );
          }

          return (
            <div
              key={`empty-slot-${index}`}
              className="w-[50px] h-[50px] rounded-[14px] border border-dashed border-[#1F2033]/12 dark:border-white/15"
              aria-hidden="true"
            />
          );
        })}
      </div>
    </OpticalGlassSurface>
  );
};
