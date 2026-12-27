import React, { useRef, useState } from 'react';
import {
  X,
  RotateCcw,
  Sparkles,
  Palette,
  LayoutGrid,
  Move,
  Download,
  Upload,
  Trash2,
} from 'lucide-react';
import type {
  AppearanceSettings,
  GestureAction,
  GridSettings,
  OpticalGlassConfig,
  OpticalPreset,
  OpticalQuality,
  ThemeMode,
} from '../model/types';
import {
  ICON_STYLE_OPTIONS,
  OPTICAL_PRESET_LABELS,
  OPTICAL_PRESETS,
  PAGE_TRANSITION_OPTIONS,
  REMOVAL_EFFECT_OPTIONS,
  WALLPAPERS,
} from '../data/presets';
import { OpticalGlassSurface } from '../optical/OpticalGlassSurface';
import { useOptical } from '../optical/OpticalContext';

type StudioTab = 'optical' | 'appearance' | 'grid' | 'motion' | 'backup';

interface SettingsStudioProps {
  initialTab?: StudioTab;
  optical: OpticalGlassConfig;
  grid: GridSettings;
  appearance: AppearanceSettings;
  onChangeOptical: (next: OpticalGlassConfig) => void;
  onChangeGrid: (next: GridSettings) => void;
  onChangeAppearance: (next: AppearanceSettings) => void;
  onExportBackup: () => void;
  onImportBackup: (rawJson: string) => { ok: boolean; message: string };
  onClearHistory: () => void;
  onResetAll: () => void;
  onClose: () => void;
}

const GESTURE_OPTIONS: Array<{ id: GestureAction; label: string }> = [
  { id: 'library', label: 'Biblioteca' },
  { id: 'search', label: 'Búsqueda global' },
  { id: 'quick-panel', label: 'Accesos rápidos' },
  { id: 'overview', label: 'Vista de páginas' },
  { id: 'none', label: 'Ninguna' },
];

const QUALITY_OPTIONS: Array<{ id: OpticalQuality; label: string }> = [
  { id: 'low', label: 'Baja' },
  { id: 'balanced', label: 'Equilibrada' },
  { id: 'high', label: 'Alta' },
  { id: 'ultra', label: 'Ultra' },
];

export const SettingsStudio: React.FC<SettingsStudioProps> = ({
  initialTab = 'optical',
  optical,
  grid,
  appearance,
  onChangeOptical,
  onChangeGrid,
  onChangeAppearance,
  onExportBackup,
  onImportBackup,
  onClearHistory,
  onResetAll,
  onClose,
}) => {
  const [tab, setTab] = useState<StudioTab>(initialTab);
  const [lensPos, setLensPos] = useState({ x: 50, y: 50 });
  const [draggingLens, setDraggingLens] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const previewBoxRef = useRef<HTMLDivElement | null>(null);
  const importInputRef = useRef<HTMLInputElement | null>(null);
  const wallpaperInputRef = useRef<HTMLInputElement | null>(null);
  const { pushImpulse, svgFilterSupported } = useOptical();

  const updateOpticalField = <K extends keyof OpticalGlassConfig>(
    key: K,
    value: OpticalGlassConfig[K]
  ) => {
    onChangeOptical({
      ...optical,
      preset: key === 'preset' ? (value as OpticalPreset) : 'custom',
      [key]: value,
    });
  };

  const applyPreset = (preset: OpticalPreset) => {
    if (preset === 'custom') {
      onChangeOptical({ ...optical, preset: 'custom' });
      return;
    }
    onChangeOptical({ ...OPTICAL_PRESETS[preset] });
  };

  const handlePreviewPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingLens || !previewBoxRef.current) return;
    const rect = previewBoxRef.current.getBoundingClientRect();
    const x = Math.max(16, Math.min(84, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.max(24, Math.min(76, ((e.clientY - rect.top) / rect.height) * 100));
    pushImpulse(e.movementX * 1.4, e.movementY * 1.4);
    setLensPos({ x, y });
  };

  const handleUploadWallpaper = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onChangeAppearance({
          ...appearance,
          customWallpaperDataUrl: reader.result,
        });
        setStatusMsg('Fondo personalizado aplicado.');
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        const res = onImportBackup(reader.result);
        setStatusMsg(res.message);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const tabs: Array<{ id: StudioTab; label: string; icon: React.ReactNode }> = [
    { id: 'optical', label: 'Óptica', icon: <Sparkles className="w-4 h-4" /> },
    { id: 'appearance', label: 'Apariencia', icon: <Palette className="w-4 h-4" /> },
    { id: 'grid', label: 'Escritorio', icon: <LayoutGrid className="w-4 h-4" /> },
    { id: 'motion', label: 'Gestos', icon: <Move className="w-4 h-4" /> },
    { id: 'backup', label: 'Respaldo', icon: <Download className="w-4 h-4" /> },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-5 bg-black/28 backdrop-blur-lg animate-aios-fade"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Estudio de personalización de AiOS Launcher"
    >
      <div
        className="w-full max-w-[780px] h-full max-h-[820px] flex flex-col animate-aios-scale"
        onClick={(e) => e.stopPropagation()}
      >
        <OpticalGlassSurface
          radiusClass="rounded-[32px]"
          tintStrength="strong"
          className="flex flex-col h-full text-[#1F2033] dark:text-[#F4F4FF]"
        >
          {/* Header */}
          <div className="flex items-center justify-between gap-4 px-5 sm:px-6 pt-5 pb-3 border-b border-black/8 dark:border-white/10 shrink-0">
            <div>
              <h2 className="text-xl sm:text-2xl font-semibold tracking-tight">
                Estudio AiOS
              </h2>
              <p className="text-xs opacity-60">
                Personalización visual, navegación y motor óptico
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar ajustes"
              className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-black/8 dark:hover:bg-white/12 transition-colors cursor-pointer shrink-0"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Navigation tabs */}
          <div className="px-4 sm:px-6 pt-3 pb-2 overflow-x-auto aios-scroll shrink-0">
            <div className="inline-flex items-center gap-1 p-1 rounded-2xl bg-black/5 dark:bg-white/8 min-w-full sm:min-w-0">
              {tabs.map((item) => {
                const active = tab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setTab(item.id);
                      setStatusMsg(null);
                    }}
                    className={`flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                      active
                        ? 'bg-white dark:bg-[#2E314A] text-[#7779E8] dark:text-[#A5A4FF] shadow-sm'
                        : 'text-[#1F2033]/65 dark:text-white/65 hover:text-[#1F2033] dark:hover:text-white'
                    }`}
                  >
                    {item.icon}
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Scrollable tab body */}
          <div className="flex-1 overflow-y-auto aios-scroll px-5 sm:px-6 py-4 space-y-6">
            {statusMsg && (
              <div className="px-4 py-2.5 rounded-2xl bg-[#7779E8]/14 text-[#4345A8] dark:text-[#C5C4FF] text-xs font-medium">
                {statusMsg}
              </div>
            )}

            {/* TAB 1: OPTICAL GLASS & REFRACTION ENGINE */}
            {tab === 'optical' && (
              <div className="space-y-6">
                {/* Interactive Live Lens Preview */}
                <div
                  ref={previewBoxRef}
                  onPointerMove={handlePreviewPointerMove}
                  onPointerUp={() => setDraggingLens(false)}
                  onPointerLeave={() => setDraggingLens(false)}
                  className="relative h-52 rounded-[26px] overflow-hidden border border-black/8 dark:border-white/12 select-none"
                  style={{
                    background:
                      'linear-gradient(135deg, #252852 0%, #3F6AD8 35%, #E87EC2 68%, #4CD4E0 100%)',
                  }}
                >
                  {/* High-contrast geometric optical test chart behind lens */}
                  <svg
                    viewBox="0 0 600 260"
                    preserveAspectRatio="xMidYMid slice"
                    className="absolute inset-0 w-full h-full pointer-events-none"
                    aria-hidden="true"
                  >
                    {Array.from({ length: 12 }).map((_, i) => (
                      <line
                        key={`v-${i}`}
                        x1={i * 54}
                        y1="0"
                        x2={i * 54}
                        y2="260"
                        stroke="rgba(255,255,255,0.28)"
                        strokeWidth="2"
                      />
                    ))}
                    {Array.from({ length: 7 }).map((_, i) => (
                      <line
                        key={`h-${i}`}
                        x1="0"
                        y1={i * 42}
                        x2="600"
                        y2={i * 42}
                        stroke="rgba(255,255,255,0.28)"
                        strokeWidth="2"
                      />
                    ))}
                    <circle cx="150" cy="128" r="62" fill="rgba(255,230,130,0.45)" />
                    <circle cx="320" cy="118" r="52" fill="rgba(255,255,255,0.34)" />
                    <circle cx="465" cy="140" r="66" fill="rgba(120,245,215,0.38)" />
                    <text
                      x="300"
                      y="142"
                      textAnchor="middle"
                      fill="rgba(255,255,255,0.85)"
                      fontSize="54"
                      fontWeight="700"
                      letterSpacing="6"
                    >
                      AiOS
                    </text>
                  </svg>

                  {/* Draggable real OpticalGlassSurface lens */}
                  <div
                    onPointerDown={(e) => {
                      e.currentTarget.setPointerCapture(e.pointerId);
                      setDraggingLens(true);
                    }}
                    className="absolute w-44 h-28 -translate-x-1/2 -translate-y-1/2 cursor-grab active:cursor-grabbing touch-none"
                    style={{
                      left: `${lensPos.x}%`,
                      top: `${lensPos.y}%`,
                    }}
                  >
                    <OpticalGlassSurface
                      radiusClass="rounded-[28px]"
                      tintStrength="normal"
                      className="w-full h-full flex flex-col items-center justify-center text-white drop-shadow"
                    >
                      <span className="text-sm font-semibold">Lente óptica</span>
                      <span className="text-[11px] opacity-85">Arrastra para probar</span>
                    </OpticalGlassSurface>
                  </div>

                  <span className="absolute bottom-2.5 right-3 text-[10px] font-medium text-white/80">
                    {svgFilterSupported
                      ? 'Motor SVG Refraction activo'
                      : 'Modo óptico adaptativo activo'}
                  </span>
                </div>

                {/* Preset cards */}
                <div>
                  <div className="flex items-center justify-between mb-2.5">
                    <h3 className="text-sm font-semibold">Perfiles ópticos</h3>
                    <button
                      type="button"
                      onClick={() => {
                        onChangeOptical({ ...OPTICAL_PRESETS.balanced });
                        setStatusMsg('Motor óptico restaurado a valores predeterminados.');
                      }}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-[#7779E8] dark:text-[#A5A4FF] hover:underline cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" /> Restaurar
                    </button>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {OPTICAL_PRESET_LABELS.map((item) => {
                      const active = optical.preset === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => applyPreset(item.id)}
                          className={`p-3 rounded-2xl text-left border transition-all cursor-pointer ${
                            active
                              ? 'border-[#7779E8] bg-[#7779E8]/14 text-[#1F2033] dark:text-white'
                              : 'border-black/8 dark:border-white/10 bg-black/[0.03] dark:bg-white/[0.04] hover:border-[#7779E8]/40'
                          }`}
                        >
                          <p className="text-xs font-semibold">{item.label}</p>
                          <p className="text-[11px] opacity-60 mt-0.5 leading-snug">
                            {item.desc}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 10 Independent Controls spanning full min–max ranges */}
                <div className="space-y-4">
                  <h3 className="text-sm font-semibold">Controles individuales</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4">
                    <SliderControl
                      label="Intensidad de refracción"
                      value={optical.refraction}
                      min={0}
                      max={100}
                      unit="%"
                      onChange={(v) => updateOpticalField('refraction', v)}
                    />
                    <SliderControl
                      label="Nivel de magnificación"
                      value={optical.magnification}
                      min={0}
                      max={100}
                      unit="%"
                      onChange={(v) => updateOpticalField('magnification', v)}
                    />
                    <SliderControl
                      label="Intensidad de distorsión"
                      value={optical.distortion}
                      min={0}
                      max={100}
                      unit="%"
                      onChange={(v) => updateOpticalField('distortion', v)}
                    />
                    <SliderControl
                      label="Desenfoque complementario"
                      value={optical.blur}
                      min={0}
                      max={40}
                      unit="px"
                      onChange={(v) => updateOpticalField('blur', v)}
                    />
                    <SliderControl
                      label="Reflejos especulares"
                      value={optical.reflections}
                      min={0}
                      max={100}
                      unit="%"
                      onChange={(v) => updateOpticalField('reflections', v)}
                    />
                    <SliderControl
                      label="Transparencia"
                      value={optical.transparency}
                      min={10}
                      max={95}
                      unit="%"
                      onChange={(v) => updateOpticalField('transparency', v)}
                    />
                    <SliderControl
                      label="Intensidad de bordes ópticos"
                      value={optical.edgeIntensity}
                      min={0}
                      max={100}
                      unit="%"
                      onChange={(v) => updateOpticalField('edgeIntensity', v)}
                    />
                    <SliderControl
                      label="Respuesta al movimiento"
                      value={optical.motionResponse}
                      min={0}
                      max={100}
                      unit="%"
                      onChange={(v) => updateOpticalField('motionResponse', v)}
                    />
                    <SliderControl
                      label="Velocidad de reacción"
                      value={optical.reactionSpeed}
                      min={10}
                      max={100}
                      unit="%"
                      onChange={(v) => updateOpticalField('reactionSpeed', v)}
                    />

                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-medium">Calidad gráfica</span>
                        <span className="text-xs opacity-60 capitalize">{optical.quality}</span>
                      </div>
                      <div className="grid grid-cols-4 gap-1 p-1 rounded-xl bg-black/6 dark:bg-white/8">
                        {QUALITY_OPTIONS.map((q) => (
                          <button
                            key={q.id}
                            type="button"
                            onClick={() => updateOpticalField('quality', q.id)}
                            className={`py-1.5 rounded-lg text-[11px] font-semibold cursor-pointer transition-colors ${
                              optical.quality === q.id
                                ? 'bg-[#7779E8] text-white'
                                : 'opacity-70 hover:opacity-100'
                            }`}
                          >
                            {q.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: APPEARANCE */}
            {tab === 'appearance' && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-sm font-semibold mb-2.5">Modo de tema</h3>
                  <div className="grid grid-cols-3 gap-2">
                    {(
                      [
                        { id: 'light', label: 'Claro' },
                        { id: 'dark', label: 'Oscuro' },
                        { id: 'auto', label: 'Sistema' },
                      ] as Array<{ id: ThemeMode; label: string }>
                    ).map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() =>
                          onChangeAppearance({ ...appearance, themeMode: m.id })
                        }
                        className={`py-2.5 rounded-2xl text-xs font-semibold border cursor-pointer transition-colors ${
                          appearance.themeMode === m.id
                            ? 'border-[#7779E8] bg-[#7779E8]/14 text-[#7779E8] dark:text-[#A5A4FF]'
                            : 'border-black/8 dark:border-white/10 bg-black/[0.03] dark:bg-white/[0.04]'
                        }`}
                      >
                        {m.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="text-sm font-semibold mb-2.5">Apariencia de iconos</h3>
                  <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                    {ICON_STYLE_OPTIONS.map((s) => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() =>
                          onChangeAppearance({ ...appearance, iconStyle: s.id })
                        }
                        className={`py-2.5 rounded-2xl text-xs font-semibold border cursor-pointer transition-colors ${
                          appearance.iconStyle === s.id
                            ? 'border-[#7779E8] bg-[#7779E8]/14 text-[#7779E8] dark:text-[#A5A4FF]'
                            : 'border-black/8 dark:border-white/10 bg-black/[0.03] dark:bg-white/[0.04]'
                        }`}
                      >
                        {s.label}
                      </button>
                    ))}
                  </div>

                  {appearance.iconStyle === 'tinted' && (
                    <div className="mt-4 space-y-3 p-4 rounded-2xl bg-black/[0.03] dark:bg-white/[0.04]">
                      <div>
                        <div className="flex justify-between text-xs font-medium mb-1.5">
                          <span>Tono</span>
                          <span className="tabular-nums opacity-65">{appearance.tintHue}°</span>
                        </div>
                        <input
                          type="range"
                          min={0}
                          max={360}
                          value={appearance.tintHue}
                          onChange={(e) =>
                            onChangeAppearance({
                              ...appearance,
                              tintHue: Number(e.target.value),
                            })
                          }
                          className="aios-hue-slider"
                        />
                      </div>
                      <SliderControl
                        label="Saturación"
                        value={appearance.tintSaturation}
                        min={10}
                        max={100}
                        unit="%"
                        onChange={(v) =>
                          onChangeAppearance({ ...appearance, tintSaturation: v })
                        }
                      />
                    </div>
                  )}
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2.5">
                    <h3 className="text-sm font-semibold">Fondo de pantalla</h3>
                    <div className="flex items-center gap-2">
                      {appearance.customWallpaperDataUrl && (
                        <button
                          type="button"
                          onClick={() =>
                            onChangeAppearance({
                              ...appearance,
                              customWallpaperDataUrl: null,
                            })
                          }
                          className="text-xs font-medium opacity-65 hover:opacity-100 cursor-pointer"
                        >
                          Quitar imagen
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => wallpaperInputRef.current?.click()}
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-[#7779E8] dark:text-[#A5A4FF] hover:underline cursor-pointer"
                      >
                        <Upload className="w-3.5 h-3.5" /> Subir imagen
                      </button>
                      <input
                        ref={wallpaperInputRef}
                        type="file"
                        accept="image/*"
                        onChange={handleUploadWallpaper}
                        className="hidden"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {WALLPAPERS.map((wp) => {
                      const active =
                        !appearance.customWallpaperDataUrl &&
                        appearance.wallpaperId === wp.id;
                      return (
                        <button
                          key={wp.id}
                          type="button"
                          onClick={() =>
                            onChangeAppearance({
                              ...appearance,
                              wallpaperId: wp.id,
                              customWallpaperDataUrl: null,
                            })
                          }
                          className={`group rounded-2xl overflow-hidden border-2 transition-all cursor-pointer text-left ${
                            active
                              ? 'border-[#7779E8]'
                              : 'border-transparent hover:border-[#7779E8]/45'
                          }`}
                        >
                          <div
                            className="h-20 w-full"
                            style={{ background: wp.background }}
                          />
                          <div className="px-2.5 py-2 bg-black/[0.04] dark:bg-white/[0.06] text-xs font-medium truncate">
                            {wp.name}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* TAB 3: DESKTOP & GRID */}
            {tab === 'grid' && (
              <div className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs font-medium mb-2">Columnas del escritorio</p>
                    <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-black/6 dark:bg-white/8">
                      {([4, 5] as const).map((cols) => (
                        <button
                          key={cols}
                          type="button"
                          onClick={() => onChangeGrid({ ...grid, homeColumns: cols })}
                          className={`py-2 rounded-lg text-xs font-semibold cursor-pointer ${
                            grid.homeColumns === cols ? 'bg-[#7779E8] text-white' : 'opacity-70'
                          }`}
                        >
                          {cols} columnas
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <p className="text-xs font-medium mb-2">Columnas de biblioteca</p>
                    <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-black/6 dark:bg-white/8">
                      {([4, 5, 6] as const).map((cols) => (
                        <button
                          key={cols}
                          type="button"
                          onClick={() => onChangeGrid({ ...grid, libraryColumns: cols })}
                          className={`py-2 rounded-lg text-xs font-semibold cursor-pointer ${
                            grid.libraryColumns === cols ? 'bg-[#7779E8] text-white' : 'opacity-70'
                          }`}
                        >
                          {cols}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <p className="text-xs font-medium mb-2">Capacidad del dock</p>
                    <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-black/6 dark:bg-white/8">
                      {([3, 4, 5] as const).map((slots) => (
                        <button
                          key={slots}
                          type="button"
                          onClick={() => onChangeGrid({ ...grid, dockMaxSlots: slots })}
                          className={`py-2 rounded-lg text-xs font-semibold cursor-pointer ${
                            grid.dockMaxSlots === slots ? 'bg-[#7779E8] text-white' : 'opacity-70'
                          }`}
                        >
                          {slots} apps
                        </button>
                      ))}
                    </div>
                  </div>

                  <SliderControl
                    label="Tamaño de iconos"
                    value={Math.round(grid.iconScale * 100)}
                    min={80}
                    max={120}
                    unit="%"
                    onChange={(v) => onChangeGrid({ ...grid, iconScale: v / 100 })}
                  />
                  <SliderControl
                    label="Espaciado horizontal"
                    value={grid.spacingX}
                    min={4}
                    max={24}
                    unit="px"
                    onChange={(v) => onChangeGrid({ ...grid, spacingX: v })}
                  />
                  <SliderControl
                    label="Espaciado vertical"
                    value={grid.spacingY}
                    min={12}
                    max={34}
                    unit="px"
                    onChange={(v) => onChangeGrid({ ...grid, spacingY: v })}
                  />
                </div>

                <div className="space-y-2 pt-2">
                  <ToggleRow
                    label="Mostrar etiquetas de aplicaciones"
                    checked={grid.showLabels}
                    onChange={(v) => onChangeGrid({ ...grid, showLabels: v })}
                  />
                  <ToggleRow
                    label="Mostrar botón de búsqueda en inicio"
                    checked={grid.showSearchButton}
                    onChange={(v) => onChangeGrid({ ...grid, showSearchButton: v })}
                  />
                  <ToggleRow
                    label="Mostrar botón de biblioteca bajo el dock"
                    checked={grid.showLibraryButton}
                    onChange={(v) => onChangeGrid({ ...grid, showLibraryButton: v })}
                  />
                  <ToggleRow
                    label="Bloquear distribución del escritorio"
                    checked={grid.lockLayout}
                    onChange={(v) => onChangeGrid({ ...grid, lockLayout: v })}
                  />
                  <ToggleRow
                    label="Añadir automáticamente aplicaciones nuevas"
                    checked={grid.autoAddNewApps}
                    onChange={(v) => onChangeGrid({ ...grid, autoAddNewApps: v })}
                  />
                </div>
              </div>
            )}

            {/* TAB 4: MOTION & GESTURES */}
            {tab === 'motion' && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-sm font-semibold mb-2.5">Transición entre páginas</h3>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {PAGE_TRANSITION_OPTIONS.map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() =>
                          onChangeAppearance({ ...appearance, pageTransition: t.id })
                        }
                        className={`py-2.5 px-3 rounded-2xl text-xs font-semibold border cursor-pointer transition-colors ${
                          appearance.pageTransition === t.id
                            ? 'border-[#7779E8] bg-[#7779E8]/14 text-[#7779E8] dark:text-[#A5A4FF]'
                            : 'border-black/8 dark:border-white/10 bg-black/[0.03] dark:bg-white/[0.04]'
                        }`}
                      >
                        {t.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="text-sm font-semibold mb-2.5">Efecto al quitar iconos</h3>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {REMOVAL_EFFECT_OPTIONS.map((ef) => (
                      <button
                        key={ef.id}
                        type="button"
                        onClick={() =>
                          onChangeAppearance({ ...appearance, removalEffect: ef.id })
                        }
                        className={`py-2.5 px-3 rounded-2xl text-xs font-semibold border cursor-pointer transition-colors ${
                          appearance.removalEffect === ef.id
                            ? 'border-[#7779E8] bg-[#7779E8]/14 text-[#7779E8] dark:text-[#A5A4FF]'
                            : 'border-black/8 dark:border-white/10 bg-black/[0.03] dark:bg-white/[0.04]'
                        }`}
                      >
                        {ef.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium mb-2">
                      Gesto deslizar hacia arriba
                    </label>
                    <select
                      value={appearance.swipeUpAction}
                      onChange={(e) =>
                        onChangeAppearance({
                          ...appearance,
                          swipeUpAction: e.target.value as GestureAction,
                        })
                      }
                      className="w-full h-11 px-3 rounded-xl bg-black/5 dark:bg-white/10 border border-black/10 dark:border-white/14 text-sm focus:outline-none focus:border-[#7779E8]"
                    >
                      {GESTURE_OPTIONS.map((opt) => (
                        <option key={opt.id} value={opt.id} className="text-black">
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium mb-2">
                      Gesto deslizar hacia abajo
                    </label>
                    <select
                      value={appearance.swipeDownAction}
                      onChange={(e) =>
                        onChangeAppearance({
                          ...appearance,
                          swipeDownAction: e.target.value as GestureAction,
                        })
                      }
                      className="w-full h-11 px-3 rounded-xl bg-black/5 dark:bg-white/10 border border-black/10 dark:border-white/14 text-sm focus:outline-none focus:border-[#7779E8]"
                    >
                      {GESTURE_OPTIONS.map((opt) => (
                        <option key={opt.id} value={opt.id} className="text-black">
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <ToggleRow
                  label="Guardar historial en búsqueda global"
                  checked={appearance.saveSearchHistory}
                  onChange={(v) =>
                    onChangeAppearance({ ...appearance, saveSearchHistory: v })
                  }
                />
              </div>
            )}

            {/* TAB 5: BACKUP & RESTORE */}
            {tab === 'backup' && (
              <div className="space-y-4">
                <p className="text-sm opacity-75 leading-relaxed">
                  Exporta toda la configuración de AiOS (páginas, carpetas, dock, widgets,
                  apariencia y parámetros del motor óptico) en un archivo JSON para restaurarla
                  en cualquier momento.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      onExportBackup();
                      setStatusMsg('Copia de seguridad descargada.');
                    }}
                    className="h-12 rounded-2xl bg-[#7779E8] hover:bg-[#6668d9] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <Download className="w-4 h-4" />
                    <span>Exportar respaldo JSON</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => importInputRef.current?.click()}
                    className="h-12 rounded-2xl bg-black/6 dark:bg-white/12 hover:bg-black/10 dark:hover:bg-white/18 text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <Upload className="w-4 h-4" />
                    <span>Importar respaldo</span>
                  </button>
                  <input
                    ref={importInputRef}
                    type="file"
                    accept="application/json"
                    onChange={handleImportFile}
                    className="hidden"
                  />
                </div>

                <div className="pt-4 border-t border-black/10 dark:border-white/12 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      onClearHistory();
                      setStatusMsg('Historial de búsqueda eliminado.');
                    }}
                    className="px-4 py-2.5 rounded-xl text-xs font-semibold bg-black/6 dark:bg-white/10 hover:bg-black/10 dark:hover:bg-white/16 inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Limpiar historial
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      onResetAll();
                      setStatusMsg('Configuración restaurada a los valores originales.');
                    }}
                    className="px-4 py-2.5 rounded-xl text-xs font-semibold bg-red-500/14 text-red-600 dark:text-red-300 hover:bg-red-500/22 inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" /> Restaurar launcher
                  </button>
                </div>
              </div>
            )}
          </div>
        </OpticalGlassSurface>
      </div>
    </div>
  );
};

interface SliderControlProps {
  label: string;
  value: number;
  min: number;
  max: number;
  unit: string;
  onChange: (value: number) => void;
}

const SliderControl: React.FC<SliderControlProps> = ({
  label,
  value,
  min,
  max,
  unit,
  onChange,
}) => (
  <div>
    <div className="flex items-center justify-between gap-2 mb-2">
      <span className="text-xs font-medium">{label}</span>
      <span className="text-xs font-mono tabular-nums opacity-70">
        {value}
        {unit}
      </span>
    </div>
    <input
      type="range"
      min={min}
      max={max}
      value={value}
      onChange={(e) => onChange(Number(e.target.value))}
      className="aios-slider"
    />
  </div>
);

interface ToggleRowProps {
  label: string;
  checked: boolean;
  onChange: (value: boolean) => void;
}

const ToggleRow: React.FC<ToggleRowProps> = ({ label, checked, onChange }) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    onClick={() => onChange(!checked)}
    className="w-full min-h-[46px] px-4 py-2 rounded-2xl bg-black/[0.03] dark:bg-white/[0.05] hover:bg-black/[0.06] dark:hover:bg-white/[0.09] flex items-center justify-between gap-4 text-left transition-colors cursor-pointer"
  >
    <span className="text-sm font-medium">{label}</span>
    <span
      className={`w-11 h-6 rounded-full p-0.5 transition-colors flex items-center shrink-0 ${
        checked ? 'bg-[#7779E8] justify-end' : 'bg-black/20 dark:bg-white/22 justify-start'
      }`}
    >
      <span className="w-5 h-5 rounded-full bg-white shadow" />
    </span>
  </button>
);
