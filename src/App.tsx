import React, { useMemo, useState, useEffect, useCallback } from 'react';
import { AppRepository } from './data/AppRepository';
import { LauncherStore, buildDefaultState } from './data/LauncherStore';
import type { LauncherPersistedState } from './model/types';
import { OpticalProvider } from './optical/OpticalContext';
import { HomeScreen } from './screens/HomeScreen';

export const App: React.FC = () => {
  const repository = useMemo(() => new AppRepository(), []);
  const store = useMemo(() => new LauncherStore(), []);
  const apps = useMemo(() => repository.getInstalledApps(), [repository]);
  const installedPackages = useMemo(() => apps.map((a) => a.packageName), [apps]);

  const [state, setState] = useState<LauncherPersistedState>(() =>
    store.load(installedPackages)
  );

  const [systemDark, setSystemDark] = useState(() =>
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-color-scheme: dark)').matches
  );

  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-color-scheme: dark)');
    if (!mq) return;
    const onChange = (e: MediaQueryListEvent) => setSystemDark(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const isDark =
    state.appearance.themeMode === 'dark' ||
    (state.appearance.themeMode === 'auto' && systemDark);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
  }, [isDark]);

  useEffect(() => {
    store.save(state);
  }, [state, store]);

  const onUpdateState = useCallback(
    (updater: (prev: LauncherPersistedState) => LauncherPersistedState) => {
      setState(updater);
    },
    []
  );

  const onExportBackup = useCallback(() => {
    const json = store.exportBackup(state);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `aios-launcher-backup-${new Date().toISOString().slice(0, 10)}.json`;
    anchor.click();
    URL.revokeObjectURL(url);
  }, [store, state]);

  const onImportBackup = useCallback(
    (rawJson: string) => {
      try {
        const imported = store.importBackup(rawJson, installedPackages);
        setState(imported);
        return { ok: true, message: 'Respaldo importado correctamente.' };
      } catch {
        return { ok: false, message: 'Archivo JSON inválido o dañado.' };
      }
    },
    [store, installedPackages]
  );

  const onResetAll = useCallback(() => {
    store.clear();
    setState(buildDefaultState(installedPackages));
  }, [store, installedPackages]);

  return (
    <OpticalProvider config={state.optical} isDark={isDark}>
      <HomeScreen
        apps={apps}
        state={state}
        isDark={isDark}
        onUpdateState={onUpdateState}
        onExportBackup={onExportBackup}
        onImportBackup={onImportBackup}
        onResetAll={onResetAll}
      />
    </OpticalProvider>
  );
};

export default App;
