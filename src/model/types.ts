export type AppIconKey =
  | 'phone'
  | 'messages'
  | 'chrome'
  | 'camera'
  | 'photos'
  | 'calendar'
  | 'clock'
  | 'notes'
  | 'weather'
  | 'maps'
  | 'music'
  | 'settings'
  | 'mail'
  | 'files'
  | 'calculator'
  | 'contacts'
  | 'store'
  | 'recorder'
  | 'reminders'
  | 'compass'
  | 'translate'
  | 'health'
  | 'wallet'
  | 'podcasts'
  | 'books'
  | 'shortcuts';

export interface AppInfo {
  name: string;
  packageName: string;
  iconKey: AppIconKey;
  gradient: [string, string];
  iconColor?: string;
  category: string;
  version: string;
  description: string;
}

export type OpticalPreset =
  | 'off'
  | 'subtle'
  | 'balanced'
  | 'pronounced'
  | 'dynamic'
  | 'custom';

export type OpticalQuality = 'low' | 'balanced' | 'high' | 'ultra';

export interface OpticalGlassConfig {
  preset: OpticalPreset;
  refraction: number; // 0-100
  magnification: number; // 0-100
  distortion: number; // 0-100
  blur: number; // 0-40 (px)
  reflections: number; // 0-100
  transparency: number; // 10-95 (%)
  edgeIntensity: number; // 0-100
  motionResponse: number; // 0-100
  reactionSpeed: number; // 10-100
  quality: OpticalQuality;
}

export type ThemeMode = 'light' | 'dark' | 'auto';
export type IconStyle = 'default' | 'dark' | 'clear' | 'bubble' | 'tinted';
export type PageTransition = 'none' | 'depth' | 'zoom' | 'fade' | 'cube' | 'flip' | 'roll';
export type IconRemovalEffect =
  | 'fade-shrink'
  | 'disintegrate'
  | 'explode'
  | 'implode'
  | 'spiral'
  | 'fade'
  | 'waterfall'
  | 'collapse';

export type GestureAction = 'library' | 'search' | 'quick-panel' | 'overview' | 'none';

export type WidgetKind = 'clock' | 'calendar' | 'battery' | 'quick-apps';
export type WidgetSize = 'small' | 'medium' | 'large';

export interface WidgetItem {
  type: 'widget';
  id: string;
  kind: WidgetKind;
  size: WidgetSize;
}

export interface FolderItem {
  type: 'folder';
  id: string;
  name: string;
  packages: string[];
}

export interface AppDesktopItem {
  type: 'app';
  id: string; // packageName
  packageName: string;
}

export type DesktopItem = AppDesktopItem | FolderItem | WidgetItem;

export interface DesktopPage {
  id: string;
  title: string;
  items: DesktopItem[];
}

export type QuickTileId =
  | 'theme'
  | 'search'
  | 'library'
  | 'edit'
  | 'optical-studio'
  | 'overview'
  | 'lock-layout'
  | 'auto-arrange'
  | 'fullscreen'
  | 'backup'
  | 'settings'
  | 'clear-history';

export type LibrarySort = 'az' | 'za' | 'category';

export interface WallpaperPreset {
  id: string;
  name: string;
  tone: 'light' | 'dark';
  background: string;
  accentOrbs: Array<{
    cx: string;
    cy: string;
    r: string;
    color: string;
  }>;
  hasOpticalGrid?: boolean;
}

export interface GridSettings {
  homeColumns: 4 | 5;
  homeRows: 5 | 6;
  libraryColumns: 4 | 5 | 6;
  iconScale: number; // 0.8 - 1.25
  showLabels: boolean;
  spacingX: number; // 4 - 24
  spacingY: number; // 12 - 36
  dockMaxSlots: 3 | 4 | 5;
  showSearchButton: boolean;
  showLibraryButton: boolean;
  lockLayout: boolean;
  autoAddNewApps: boolean;
}

export interface AppearanceSettings {
  themeMode: ThemeMode;
  iconStyle: IconStyle;
  tintHue: number; // 0-360
  tintSaturation: number; // 0-100
  wallpaperId: string;
  customWallpaperDataUrl: string | null;
  pageTransition: PageTransition;
  removalEffect: IconRemovalEffect;
  swipeUpAction: GestureAction;
  swipeDownAction: GestureAction;
  saveSearchHistory: boolean;
  librarySort: LibrarySort;
  showHiddenInLibrary: boolean;
}

export interface LauncherPersistedState {
  schemaVersion: number;
  pages: DesktopPage[];
  dockPackages: string[];
  hiddenPackages: string[];
  searchHistory: string[];
  quickTiles: QuickTileId[];
  optical: OpticalGlassConfig;
  grid: GridSettings;
  appearance: AppearanceSettings;
}
