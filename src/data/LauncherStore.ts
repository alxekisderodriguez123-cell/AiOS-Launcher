import type {
  DesktopItem,
  DesktopPage,
  LauncherPersistedState,
} from '../model/types';
import {
  OPTICAL_PRESETS,
  DEFAULT_GRID_SETTINGS,
  DEFAULT_APPEARANCE_SETTINGS,
  DEFAULT_QUICK_TILES,
} from './presets';
import { DEFAULT_DOCK_PACKAGES } from './AppRepository';

const V2_KEY = 'aios_launcher_state_v2';
const LEGACY_KEY = 'aios_launcher_preferences';
export const CURRENT_SCHEMA_VERSION = 2;

export function buildDefaultState(installedPackages: string[]): LauncherPersistedState {
  const pkgSet = new Set(installedPackages);
  const dockPackages: string[] = [];

  for (const candidate of DEFAULT_DOCK_PACKAGES) {
    if (pkgSet.has(candidate) && !dockPackages.includes(candidate)) {
      dockPackages.push(candidate);
      if (dockPackages.length >= 4) break;
    }
  }

  const dockSet = new Set(dockPackages);
  const remaining = installedPackages.filter((p) => !dockSet.has(p));

  const page1Items: DesktopItem[] = [
    { type: 'widget', id: 'widget-clock-default', kind: 'clock', size: 'medium' },
    { type: 'widget', id: 'widget-calendar-default', kind: 'calendar', size: 'small' },
    ...remaining.slice(0, 12).map((pkg): DesktopItem => ({
      type: 'app',
      id: pkg,
      packageName: pkg,
    })),
  ];

  const page2Items: DesktopItem[] = [
    { type: 'widget', id: 'widget-battery-default', kind: 'battery', size: 'small' },
    ...remaining.slice(12, 16).map((pkg): DesktopItem => ({
      type: 'app',
      id: pkg,
      packageName: pkg,
    })),
    ...(remaining.length > 16
      ? [
          {
            type: 'folder' as const,
            id: 'folder-utilidades',
            name: 'Utilidades',
            packages: remaining.slice(16, 22),
          },
          ...remaining.slice(22).map((pkg): DesktopItem => ({
            type: 'app',
            id: pkg,
            packageName: pkg,
          })),
        ]
      : []),
  ];

  const pages: DesktopPage[] = [
    { id: 'page-1', title: 'Inicio', items: page1Items },
    ...(page2Items.length > 0
      ? [{ id: 'page-2', title: 'Organización', items: page2Items }]
      : []),
  ];

  return {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    pages,
    dockPackages,
    hiddenPackages: [],
    searchHistory: [],
    quickTiles: [...DEFAULT_QUICK_TILES],
    optical: { ...OPTICAL_PRESETS.balanced },
    grid: { ...DEFAULT_GRID_SETTINGS },
    appearance: { ...DEFAULT_APPEARANCE_SETTINGS },
  };
}

export class LauncherStore {
  load(installedPackages: string[]): LauncherPersistedState {
    const fallback = buildDefaultState(installedPackages);
    try {
      const rawV2 = window.localStorage.getItem(V2_KEY);
      if (rawV2) {
        const parsed = JSON.parse(rawV2) as Partial<LauncherPersistedState>;
        return this.sanitize(parsed, installedPackages, fallback);
      }

      // Migrate seamlessly from v0.3.0 legacy preferences if present
      const rawLegacy = window.localStorage.getItem(LEGACY_KEY);
      if (rawLegacy) {
        const legacy = JSON.parse(rawLegacy) as {
          desktop_order?: string[];
          dock_apps?: string[];
          hidden_apps?: string[];
        };
        const pkgSet = new Set(installedPackages);
        const dock = Array.isArray(legacy.dock_apps)
          ? legacy.dock_apps.filter((p) => pkgSet.has(p)).slice(0, 5)
          : fallback.dockPackages;
        const hidden = Array.isArray(legacy.hidden_apps)
          ? legacy.hidden_apps.filter((p) => pkgSet.has(p))
          : [];
        const dockSet = new Set(dock);
        const hiddenSet = new Set(hidden);
        const ordered = Array.isArray(legacy.desktop_order)
          ? legacy.desktop_order.filter((p) => pkgSet.has(p))
          : [];
        const orderedSet = new Set(ordered);
        const merged = [
          ...ordered,
          ...installedPackages.filter((p) => !orderedSet.has(p)),
        ].filter((p) => !dockSet.has(p) && !hiddenSet.has(p));

        return {
          ...fallback,
          dockPackages: dock.length > 0 ? dock : fallback.dockPackages,
          hiddenPackages: hidden,
          pages: [
            {
              id: 'page-1',
              title: 'Inicio',
              items: [
                { type: 'widget', id: 'widget-clock-default', kind: 'clock', size: 'medium' },
                ...merged.slice(0, 14).map((pkg): DesktopItem => ({
                  type: 'app',
                  id: pkg,
                  packageName: pkg,
                })),
              ],
            },
            ...(merged.length > 14
              ? [
                  {
                    id: 'page-2',
                    title: 'Más apps',
                    items: merged.slice(14).map((pkg): DesktopItem => ({
                      type: 'app',
                      id: pkg,
                      packageName: pkg,
                    })),
                  },
                ]
              : []),
          ],
        };
      }
    } catch {
      // Corrupt storage gracefully falls back to clean defaults
    }

    return fallback;
  }

  save(state: LauncherPersistedState): void {
    try {
      window.localStorage.setItem(V2_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors (e.g. huge custom wallpaper in private mode)
    }
  }

  clear(): void {
    try {
      window.localStorage.removeItem(V2_KEY);
      window.localStorage.removeItem(LEGACY_KEY);
    } catch {
      // Ignore
    }
  }

  exportBackup(state: LauncherPersistedState): string {
    return JSON.stringify(
      {
        exportedAt: new Date().toISOString(),
        app: 'AiOS Launcher',
        version: '0.4.0',
        data: state,
      },
      null,
      2
    );
  }

  importBackup(rawJson: string, installedPackages: string[]): LauncherPersistedState {
    const parsed = JSON.parse(rawJson) as { data?: Partial<LauncherPersistedState> } & Partial<LauncherPersistedState>;
    const payload = parsed.data ?? parsed;
    const fallback = buildDefaultState(installedPackages);
    return this.sanitize(payload, installedPackages, fallback);
  }

  private sanitize(
    parsed: Partial<LauncherPersistedState>,
    installedPackages: string[],
    fallback: LauncherPersistedState
  ): LauncherPersistedState {
    const validPkgs = new Set(installedPackages);

    const optical = {
      ...OPTICAL_PRESETS.balanced,
      ...(parsed.optical ?? {}),
    };

    const grid = {
      ...DEFAULT_GRID_SETTINGS,
      ...(parsed.grid ?? {}),
    };

    const appearance = {
      ...DEFAULT_APPEARANCE_SETTINGS,
      ...(parsed.appearance ?? {}),
    };

    const dockPackages = Array.isArray(parsed.dockPackages)
      ? Array.from(new Set(parsed.dockPackages.filter((p) => validPkgs.has(p)))).slice(
          0,
          grid.dockMaxSlots
        )
      : fallback.dockPackages;

    const hiddenPackages = Array.isArray(parsed.hiddenPackages)
      ? Array.from(new Set(parsed.hiddenPackages.filter((p) => validPkgs.has(p))))
      : [];

    const pages: DesktopPage[] =
      Array.isArray(parsed.pages) && parsed.pages.length > 0
        ? parsed.pages.map((page, index) => ({
            id: typeof page.id === 'string' && page.id ? page.id : `page-${index + 1}`,
            title: typeof page.title === 'string' && page.title ? page.title : `Página ${index + 1}`,
            items: Array.isArray(page.items)
              ? page.items
                  .map((item): DesktopItem | null => {
                    if (!item || typeof item !== 'object') return null;
                    if (item.type === 'app' && validPkgs.has(item.packageName)) {
                      return item;
                    }
                    if (item.type === 'folder' && Array.isArray(item.packages)) {
                      return {
                        ...item,
                        packages: item.packages.filter((p) => validPkgs.has(p)),
                      };
                    }
                    if (item.type === 'widget' && item.kind && item.size) {
                      return item;
                    }
                    return null;
                  })
                  .filter((i): i is DesktopItem => i !== null)
              : [],
          }))
        : fallback.pages;

    // Auto-add any newly discovered packages if enabled
    if (grid.autoAddNewApps) {
      const placed = new Set<string>([...dockPackages, ...hiddenPackages]);
      for (const page of pages) {
        for (const item of page.items) {
          if (item.type === 'app') placed.add(item.packageName);
          if (item.type === 'folder') item.packages.forEach((p) => placed.add(p));
        }
      }
      const unplaced = installedPackages.filter((p) => !placed.has(p));
      if (unplaced.length > 0) {
        const lastPage = pages[pages.length - 1];
        for (const pkg of unplaced) {
          lastPage.items.push({ type: 'app', id: pkg, packageName: pkg });
        }
      }
    }

    const searchHistory = Array.isArray(parsed.searchHistory)
      ? parsed.searchHistory.filter((q): q is string => typeof q === 'string' && q.trim().length > 0).slice(0, 10)
      : [];

    const quickTiles =
      Array.isArray(parsed.quickTiles) && parsed.quickTiles.length > 0
        ? Array.from(new Set(parsed.quickTiles))
        : [...DEFAULT_QUICK_TILES];

    return {
      schemaVersion: CURRENT_SCHEMA_VERSION,
      pages,
      dockPackages,
      hiddenPackages,
      searchHistory,
      quickTiles,
      optical,
      grid,
      appearance,
    };
  }
}
