import type {
  OpticalGlassConfig,
  OpticalPreset,
  WallpaperPreset,
  QuickTileId,
  PageTransition,
  IconRemovalEffect,
  IconStyle,
  GridSettings,
  AppearanceSettings,
} from '../model/types';

export const OPTICAL_PRESETS: Record<Exclude<OpticalPreset, 'custom'>, OpticalGlassConfig> = {
  off: {
    preset: 'off',
    refraction: 0,
    magnification: 0,
    distortion: 0,
    blur: 0,
    reflections: 0,
    transparency: 92,
    edgeIntensity: 0,
    motionResponse: 0,
    reactionSpeed: 50,
    quality: 'low',
  },
  subtle: {
    preset: 'subtle',
    refraction: 24,
    magnification: 16,
    distortion: 18,
    blur: 14,
    reflections: 36,
    transparency: 42,
    edgeIntensity: 38,
    motionResponse: 28,
    reactionSpeed: 48,
    quality: 'balanced',
  },
  balanced: {
    preset: 'balanced',
    refraction: 52,
    magnification: 36,
    distortion: 42,
    blur: 18,
    reflections: 60,
    transparency: 32,
    edgeIntensity: 62,
    motionResponse: 58,
    reactionSpeed: 64,
    quality: 'high',
  },
  pronounced: {
    preset: 'pronounced',
    refraction: 82,
    magnification: 68,
    distortion: 74,
    blur: 12,
    reflections: 80,
    transparency: 24,
    edgeIntensity: 86,
    motionResponse: 74,
    reactionSpeed: 72,
    quality: 'ultra',
  },
  dynamic: {
    preset: 'dynamic',
    refraction: 72,
    magnification: 58,
    distortion: 64,
    blur: 10,
    reflections: 88,
    transparency: 26,
    edgeIntensity: 78,
    motionResponse: 96,
    reactionSpeed: 88,
    quality: 'ultra',
  },
};

export const OPTICAL_PRESET_LABELS: Array<{ id: OpticalPreset; label: string; desc: string }> = [
  { id: 'off', label: 'Desactivado', desc: 'Superficie limpia sin refracción' },
  { id: 'subtle', label: 'Sutil', desc: 'Brillo suave y leve curvatura' },
  { id: 'balanced', label: 'Equilibrado', desc: 'Lente óptica clara y fluida' },
  { id: 'pronounced', label: 'Pronunciado', desc: 'Refracción intensa y bordes vivos' },
  { id: 'dynamic', label: 'Dinámico', desc: 'Alta reacción física al movimiento' },
  { id: 'custom', label: 'Personalizado', desc: 'Ajuste manual de cada parámetro' },
];

export const DEFAULT_GRID_SETTINGS: GridSettings = {
  homeColumns: 4,
  homeRows: 5,
  libraryColumns: 4,
  iconScale: 1,
  showLabels: true,
  spacingX: 10,
  spacingY: 20,
  dockMaxSlots: 4,
  showSearchButton: true,
  showLibraryButton: true,
  lockLayout: false,
  autoAddNewApps: true,
};

export const DEFAULT_APPEARANCE_SETTINGS: AppearanceSettings = {
  themeMode: 'light',
  iconStyle: 'default',
  tintHue: 238,
  tintSaturation: 68,
  wallpaperId: 'aios-aurora-prism',
  customWallpaperDataUrl: null,
  pageTransition: 'depth',
  removalEffect: 'fade-shrink',
  swipeUpAction: 'library',
  swipeDownAction: 'search',
  saveSearchHistory: true,
  librarySort: 'az',
  showHiddenInLibrary: true,
};

export const DEFAULT_QUICK_TILES: QuickTileId[] = [
  'theme',
  'optical-studio',
  'search',
  'library',
  'edit',
  'overview',
  'lock-layout',
  'fullscreen',
];

export interface QuickTileMeta {
  id: QuickTileId;
  label: string;
  description: string;
}

export const QUICK_TILE_REGISTRY: QuickTileMeta[] = [
  { id: 'theme', label: 'Tema', description: 'Alternar entre modo claro y oscuro' },
  { id: 'optical-studio', label: 'Óptica', description: 'Ajustar el motor de refracción' },
  { id: 'search', label: 'Buscar', description: 'Abrir búsqueda global' },
  { id: 'library', label: 'Biblioteca', description: 'Mostrar todas las aplicaciones' },
  { id: 'edit', label: 'Editar', description: 'Organizar escritorio y widgets' },
  { id: 'overview', label: 'Páginas', description: 'Vista general de pantallas' },
  { id: 'lock-layout', label: 'Bloqueo', description: 'Bloquear o liberar distribución' },
  { id: 'auto-arrange', label: 'Ordenar', description: 'Auto-organizar iconos' },
  { id: 'fullscreen', label: 'Pantalla', description: 'Entrar o salir de pantalla completa' },
  { id: 'backup', label: 'Respaldo', description: 'Descargar copia en JSON' },
  { id: 'settings', label: 'Ajustes', description: 'Abrir panel de personalización' },
  { id: 'clear-history', label: 'Historial', description: 'Borrar búsquedas recientes' },
];

export const WALLPAPERS: WallpaperPreset[] = [
  {
    id: 'aios-aurora-prism',
    name: 'Prisma Lavanda',
    tone: 'light',
    background: 'linear-gradient(160deg, #E8EAFF 0%, #D9DCF8 34%, #F2E7FA 68%, #DCEAF8 100%)',
    accentOrbs: [
      { cx: '14%', cy: '18%', r: '62%', color: 'rgba(255, 255, 255, 0.85)' },
      { cx: '88%', cy: '28%', r: '48%', color: 'rgba(130, 148, 255, 0.45)' },
      { cx: '78%', cy: '76%', r: '56%', color: 'rgba(229, 174, 244, 0.56)' },
      { cx: '20%', cy: '80%', r: '45%', color: 'rgba(148, 212, 245, 0.42)' },
    ],
    hasOpticalGrid: true,
  },
  {
    id: 'aios-deep-fjord',
    name: 'Fiordo Profundo',
    tone: 'dark',
    background: 'linear-gradient(180deg, #0E4D64 0%, #09354B 36%, #071F30 70%, #040D18 100%)',
    accentOrbs: [
      { cx: '50%', cy: '12%', r: '68%', color: 'rgba(54, 194, 212, 0.44)' },
      { cx: '20%', cy: '48%', r: '52%', color: 'rgba(32, 134, 168, 0.34)' },
      { cx: '86%', cy: '62%', r: '48%', color: 'rgba(18, 92, 136, 0.38)' },
    ],
  },
  {
    id: 'aios-obsidian-wave',
    name: 'Obsidiana',
    tone: 'dark',
    background: 'linear-gradient(160deg, #161828 0%, #1F1B36 45%, #111624 100%)',
    accentOrbs: [
      { cx: '18%', cy: '24%', r: '54%', color: 'rgba(119, 121, 232, 0.46)' },
      { cx: '82%', cy: '70%', r: '52%', color: 'rgba(72, 189, 224, 0.3)' },
      { cx: '56%', cy: '42%', r: '42%', color: 'rgba(198, 122, 242, 0.24)' },
    ],
    hasOpticalGrid: true,
  },
  {
    id: 'aios-pearl-horizon',
    name: 'Horizonte Perla',
    tone: 'light',
    background: 'linear-gradient(170deg, #F6F7FC 0%, #E7EEF7 48%, #F2EBF3 100%)',
    accentOrbs: [
      { cx: '22%', cy: '14%', r: '58%', color: 'rgba(255, 255, 255, 0.92)' },
      { cx: '82%', cy: '38%', r: '48%', color: 'rgba(146, 196, 255, 0.34)' },
      { cx: '30%', cy: '82%', r: '52%', color: 'rgba(232, 190, 214, 0.35)' },
    ],
  },
  {
    id: 'aios-azure-bloom',
    name: 'Azul Boreal',
    tone: 'dark',
    background: 'linear-gradient(155deg, #0D2246 0%, #1B3B78 44%, #10203E 100%)',
    accentOrbs: [
      { cx: '24%', cy: '26%', r: '55%', color: 'rgba(92, 178, 255, 0.45)' },
      { cx: '76%', cy: '66%', r: '56%', color: 'rgba(128, 114, 245, 0.4)' },
    ],
  },
  {
    id: 'aios-sunset-quartz',
    name: 'Cuarzo Solar',
    tone: 'light',
    background: 'linear-gradient(160deg, #FCEFE6 0%, #F4DFEC 46%, #DFE6FB 100%)',
    accentOrbs: [
      { cx: '22%', cy: '20%', r: '56%', color: 'rgba(255, 198, 150, 0.56)' },
      { cx: '78%', cy: '38%', r: '50%', color: 'rgba(234, 152, 196, 0.48)' },
      { cx: '50%', cy: '82%', r: '58%', color: 'rgba(154, 178, 252, 0.46)' },
    ],
    hasOpticalGrid: true,
  },
];

export const PAGE_TRANSITION_OPTIONS: Array<{ id: PageTransition; label: string }> = [
  { id: 'none', label: 'Ninguna' },
  { id: 'depth', label: 'Profundidad' },
  { id: 'zoom', label: 'Zoom' },
  { id: 'fade', label: 'Fundido' },
  { id: 'cube', label: 'Cubo 3D' },
  { id: 'flip', label: 'Volteo' },
  { id: 'roll', label: 'Rodillo' },
];

export const REMOVAL_EFFECT_OPTIONS: Array<{ id: IconRemovalEffect; label: string }> = [
  { id: 'fade-shrink', label: 'Desvanecer y encoger' },
  { id: 'disintegrate', label: 'Desintegrar' },
  { id: 'explode', label: 'Explosión' },
  { id: 'implode', label: 'Implosión' },
  { id: 'spiral', label: 'Espiral' },
  { id: 'fade', label: 'Fundido simple' },
  { id: 'waterfall', label: 'Cascada' },
  { id: 'collapse', label: 'Colapso' },
];

export const ICON_STYLE_OPTIONS: Array<{ id: IconStyle; label: string }> = [
  { id: 'default', label: 'Original' },
  { id: 'dark', label: 'Oscuro' },
  { id: 'clear', label: 'Cristal' },
  { id: 'bubble', label: 'Burbuja' },
  { id: 'tinted', label: 'Teñido' },
];
