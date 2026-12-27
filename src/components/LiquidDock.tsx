import React from 'react';
import type { AppInfo } from '../model/AppInfo';
import { AppIcon } from './AppIcon';

interface LiquidDockProps {
  apps: AppInfo[];
  onLaunch: (packageName: string) => void;
  onLongClick: (packageName: string) => void;
}

export const LiquidDock: React.FC<LiquidDockProps> = ({
  apps,
  onLaunch,
  onLongClick,
}) => {
  const slots = [0, 1, 2, 3];

  return (
    <div
      className="aios-dock-surface w-full rounded-[31px] px-[13px] py-[13px]"
      role="toolbar"
      aria-label="Dock de aplicaciones"
    >
      <div className="grid grid-cols-4 items-center justify-items-center gap-1">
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
              />
            );
          }

          return (
            <div
              key={`empty-slot-${index}`}
              className="w-[51px] h-[51px]"
              aria-hidden="true"
            />
          );
        })}
      </div>
    </div>
  );
};
