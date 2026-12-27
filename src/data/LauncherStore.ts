const PREFERENCES_KEY = 'aios_launcher_preferences';

interface StoredPreferences {
  desktop_order: string[];
  dock_apps: string[];
  hidden_apps: string[];
}

export class LauncherStore {
  private readPreferences(): StoredPreferences {
    try {
      const raw = window.localStorage.getItem(PREFERENCES_KEY);
      if (!raw) {
        return { desktop_order: [], dock_apps: [], hidden_apps: [] };
      }
      const parsed = JSON.parse(raw) as Partial<StoredPreferences>;
      return {
        desktop_order: Array.isArray(parsed.desktop_order)
          ? parsed.desktop_order.filter((v): v is string => typeof v === 'string' && v.trim().length > 0)
          : [],
        dock_apps: Array.isArray(parsed.dock_apps)
          ? parsed.dock_apps.filter((v): v is string => typeof v === 'string' && v.trim().length > 0)
          : [],
        hidden_apps: Array.isArray(parsed.hidden_apps)
          ? parsed.hidden_apps.filter((v): v is string => typeof v === 'string' && v.trim().length > 0)
          : [],
      };
    } catch {
      return { desktop_order: [], dock_apps: [], hidden_apps: [] };
    }
  }

  private writePreferences(next: StoredPreferences): void {
    try {
      window.localStorage.setItem(PREFERENCES_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota or private browsing write failures
    }
  }

  getAppOrder(): string[] {
    return this.readPreferences().desktop_order;
  }

  saveAppOrder(packages: string[]): void {
    const prefs = this.readPreferences();
    this.writePreferences({ ...prefs, desktop_order: [...packages] });
  }

  getDockApps(): string[] {
    return this.readPreferences().dock_apps;
  }

  saveDockApps(packages: string[]): void {
    const prefs = this.readPreferences();
    this.writePreferences({ ...prefs, dock_apps: [...packages] });
  }

  getHiddenApps(): Set<string> {
    return new Set(this.readPreferences().hidden_apps);
  }

  saveHiddenApps(packages: Set<string>): void {
    const prefs = this.readPreferences();
    this.writePreferences({ ...prefs, hidden_apps: Array.from(packages) });
  }

  orderApps(installedPackages: string[]): string[] {
    const savedOrder = this.getAppOrder();
    const installed = new Set(installedPackages);
    const savedSet = new Set(savedOrder);

    return [
      ...savedOrder.filter((pkg) => installed.has(pkg)),
      ...installedPackages.filter((pkg) => !savedSet.has(pkg)),
    ];
  }

  getConfiguredDock(installedPackages: string[], defaults: string[]): string[] {
    const saved = this.getDockApps();
    const source = saved.length === 0 ? defaults : saved;
    const installed = new Set(installedPackages);
    const seen = new Set<string>();
    const result: string[] = [];

    for (const pkg of source) {
      if (installed.has(pkg) && !seen.has(pkg)) {
        seen.add(pkg);
        result.push(pkg);
        if (result.length >= 4) break;
      }
    }

    return result;
  }
}
