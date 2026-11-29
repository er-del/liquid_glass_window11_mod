import React, { useState, useRef, useEffect, useMemo } from 'react';
import {
  Folder,
  FileCode2,
  HardDrive,
  Monitor,
  Download,
  FileText,
  Sun,
  Moon,
  Maximize2,
  Minimize2,
  X,
  Minus,
  ChevronRight,
  RotateCcw,
  Layers,
  Eye,
} from 'lucide-react';
import {
  ModStudioConfig,
  computePreviewOptics,
  BACKDROP_OPTIONS,
} from '../lib/windhawkConfig';
import { createGlassBevelDisplacementMap } from '../lib/liquidGlassFilter';

interface DesktopPreviewProps {
  config: ModStudioConfig;
  darkMode: boolean;
  onToggleDarkMode: () => void;
}

const DARK_WALLPAPER = '/src/assets/images/wallpaper_obsidian_prism_1795922879958.jpg';
const LIGHT_WALLPAPER = '/src/assets/images/wallpaper_daylight_silk_1795922879911.jpg';

const SAMPLE_FILES = [
  { name: 'translucent-windows-liquid-glass.wh.cpp', type: 'Windhawk Mod Source', size: '252 KB', modified: '2026-11-28 19:24' },
  { name: 'DesktopGlassCalibration.icc', type: 'Color Profile', size: '18 KB', modified: '2026-11-28 18:10' },
  { name: 'ExplorerStyler_Theme.json', type: 'JSON Configuration', size: '12 KB', modified: '2026-11-27 21:42' },
  { name: 'dwmapi_hooks_notes.md', type: 'Markdown Document', size: '6 KB', modified: '2026-11-26 14:05' },
  { name: 'System32_UxTheme_Verify.log', type: 'Diagnostic Log', size: '42 KB', modified: '2026-11-25 09:30' },
];

export const DesktopPreview: React.FC<DesktopPreviewProps> = ({
  config,
  darkMode,
  onToggleDarkMode,
}) => {
  const [isActive, setIsActive] = useState(true);
  const [isMaximized, setIsMaximized] = useState(false);
  const [showFlyout, setShowFlyout] = useState(true);
  const [selectedRow, setSelectedRow] = useState(0);
  const [imgError, setImgError] = useState(false);
  const [windowOffset, setWindowOffset] = useState({ x: 0, y: 0 });
  const [displacementUrl, setDisplacementUrl] = useState('');

  const dragStartRef = useRef<{ startX: number; startY: number; origX: number; origY: number } | null>(null);
  const canvasRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setDisplacementUrl(createGlassBevelDisplacementMap(256, 256, 0.14, 0.12));
  }, []);

  const optics = useMemo(
    () => computePreviewOptics(config, darkMode, isActive, isMaximized),
    [config, darkMode, isActive, isMaximized]
  );

  const backdropLabel =
    BACKDROP_OPTIONS.find((opt) => opt.id === config.backdropType)?.label ?? config.backdropType;

  const isLiquid = config.backdropType === 'liquid_glass';
  const wallpaperUrl = darkMode ? DARK_WALLPAPER : LIGHT_WALLPAPER;

  const combinedBackdropFilter =
    optics.useRefractionFilter && displacementUrl
      ? `${optics.backdropFilter} url(#liquid-glass-refract)`
      : optics.backdropFilter;

  const handleCanvasPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const xPct = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
    const yPct = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100));
    canvasRef.current.style.setProperty('--lg-x', `${xPct.toFixed(1)}%`);
    canvasRef.current.style.setProperty('--lg-y', `${yPct.toFixed(1)}%`);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isMaximized) return;
    if ((e.target as HTMLElement).closest('button')) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragStartRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      origX: windowOffset.x,
      origY: windowOffset.y,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStartRef.current) return;
    const dx = Math.max(-140, Math.min(140, e.clientX - dragStartRef.current.startX));
    const dy = Math.max(-60, Math.min(80, e.clientY - dragStartRef.current.startY));
    setWindowOffset({
      x: dragStartRef.current.origX + dx,
      y: dragStartRef.current.origY + dy,
    });
  };

  const handlePointerUp = () => {
    dragStartRef.current = null;
  };

  const capsuleStyle: React.CSSProperties =
    isLiquid && config.themeBackground
      ? {
          background: darkMode
            ? 'linear-gradient(180deg, rgba(255,255,255,0.22) 0%, rgba(255,255,255,0.06) 55%, rgba(255,255,255,0.10) 100%)'
            : 'linear-gradient(180deg, rgba(255,255,255,0.88) 0%, rgba(255,255,255,0.42) 55%, rgba(255,255,255,0.68) 100%)',
          borderColor: darkMode ? 'rgba(255,255,255,0.34)' : 'rgba(255,255,255,0.96)',
          boxShadow: darkMode
            ? 'inset 0 1px 0 rgba(255,255,255,0.45), inset 0 -1px 0 rgba(160,215,255,0.18), 0 4px 12px rgba(0,0,0,0.22)'
            : 'inset 0 1px 0 rgba(255,255,255,1), inset 0 -1px 0 rgba(255,255,255,0.7), 0 4px 12px rgba(15,23,42,0.08)',
        }
      : {
          background: darkMode ? 'rgba(255,255,255,0.06)' : 'rgba(15,23,42,0.04)',
          borderColor: darkMode ? 'rgba(255,255,255,0.12)' : 'rgba(15,23,42,0.12)',
        };

  return (
    <section aria-label="Windows 11 Desktop Glass Preview" className="flex flex-col gap-3">
      {/* Hidden SVG Optical Bevel Displacement Filter for Real Edge Refraction */}
      <svg aria-hidden="true" className="absolute w-0 h-0 pointer-events-none">
        <defs>
          <filter
            id="liquid-glass-refract"
            x="0%"
            y="0%"
            width="100%"
            height="100%"
            colorInterpolationFilters="sRGB"
          >
            {displacementUrl && (
              <>
                <feImage
                  href={displacementUrl}
                  x="0"
                  y="0"
                  width="100%"
                  height="100%"
                  preserveAspectRatio="none"
                  result="bevelMap"
                />
                <feDisplacementMap
                  in="SourceGraphic"
                  in2="bevelMap"
                  scale={optics.refractionScalePx}
                  xChannelSelector="R"
                  yChannelSelector="G"
                />
              </>
            )}
          </filter>
        </defs>
      </svg>

      {/* Simulation Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white border border-slate-200 rounded-xl px-4 py-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onToggleDarkMode}
            className="inline-flex items-center gap-2 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 bg-slate-50 text-slate-800 hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {darkMode ? <Moon className="w-3.5 h-3.5 text-blue-600" /> : <Sun className="w-3.5 h-3.5 text-amber-600" />}
            <span>{darkMode ? 'Dark Mode' : 'Light Mode'}</span>
          </button>

          <button
            type="button"
            onClick={() => setIsActive((prev) => !prev)}
            className={`inline-flex items-center gap-2 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              isActive
                ? 'border-blue-200 bg-blue-50 text-blue-800'
                : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            <span>{isActive ? 'Window Focused' : 'Window Unfocused'}</span>
          </button>

          <button
            type="button"
            onClick={() => setIsMaximized((prev) => !prev)}
            className={`inline-flex items-center gap-2 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              isMaximized
                ? 'border-blue-200 bg-blue-50 text-blue-800'
                : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
            }`}
          >
            {isMaximized ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
            <span>{isMaximized ? 'Maximized' : 'Restored'}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowFlyout((prev) => !prev)}
            className={`inline-flex items-center gap-2 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              showFlyout
                ? 'border-blue-200 bg-blue-50 text-blue-800'
                : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>{showFlyout ? 'Flyout Visible' : 'Flyout Hidden'}</span>
          </button>
        </div>

        {(windowOffset.x !== 0 || windowOffset.y !== 0) && (
          <button
            type="button"
            onClick={() => setWindowOffset({ x: 0, y: 0 })}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 rounded-lg hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Center Window</span>
          </button>
        )}
      </div>

      {/* Interactive Desktop Viewport */}
      <div
        ref={canvasRef}
        onPointerMove={handleCanvasPointerMove}
        data-testid="desktop-preview-canvas"
        data-backdrop={config.backdropType}
        data-theme={darkMode ? 'dark' : 'light'}
        className="relative w-full h-[560px] rounded-2xl overflow-hidden border border-slate-300/80 select-none shadow-sm"
        style={
          {
            '--lg-x': '36%',
            '--lg-y': '28%',
            background: darkMode
              ? 'radial-gradient(circle at 30% 25%, #163a5f 0%, #09111e 65%, #05080f 100%)'
              : 'radial-gradient(circle at 25% 25%, #dbeafe 0%, #f5e1d8 55%, #e2e8f0 100%)',
          } as React.CSSProperties
        }
      >
        {!imgError && (
          <img
            src={wallpaperUrl}
            alt={darkMode ? 'Obsidian prism desktop wallpaper' : 'Daylight silk desktop wallpaper'}
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="absolute inset-0 w-full h-full object-cover pointer-events-none transition-opacity duration-200"
          />
        )}

        {/* Secondary Background Window (Layered Refraction Reference) */}
        {!isMaximized && (
          <div
            aria-hidden="true"
            className="absolute left-7 top-7 w-[330px] h-[250px] p-4 transition-all duration-200 overflow-hidden"
            style={{
              backdropFilter: combinedBackdropFilter,
              WebkitBackdropFilter: combinedBackdropFilter,
              backgroundColor: optics.backgroundColor,
              border: `1.5px solid ${optics.borderColor}`,
              borderRadius: `${optics.borderRadiusPx}px`,
              boxShadow:
                optics.specularTopHighlight !== 'none'
                  ? `${optics.specularTopHighlight}, 0 22px 48px rgba(0, 0, 0, ${darkMode ? 0.4 : 0.16})`
                  : '0 14px 32px rgba(0, 0, 0, 0.2)',
              color: optics.textColor,
            }}
          >
            {isLiquid && (
              <div
                className="pointer-events-none absolute inset-0"
                style={{
                  background:
                    'radial-gradient(320px circle at var(--lg-x) var(--lg-y), rgba(255,255,255,0.16), transparent 65%)',
                }}
              />
            )}
            <div className="relative flex items-center justify-between pb-3 border-b" style={{ borderColor: darkMode ? 'rgba(255,255,255,0.12)' : 'rgba(15,23,42,0.1)' }}>
              <span className="text-xs font-semibold tracking-tight">System Display Calibration</span>
              <span className="text-[11px] font-mono opacity-75">60 Hz · sRGB</span>
            </div>
            <div className="relative mt-4 space-y-2.5 text-xs" style={{ color: optics.mutedTextColor }}>
              <div className="flex justify-between">
                <span>Transparency Effects</span>
                <span className="font-mono">Enabled</span>
              </div>
              <div className="flex justify-between">
                <span>Energy Saver</span>
                <span className="font-mono">Off</span>
              </div>
              <div className="flex justify-between">
                <span>Composition API</span>
                <span className="font-mono">{isLiquid ? 'WCA + DWM34' : config.backdropType}</span>
              </div>
              <div
                className="mt-4 h-16 rounded-xl border flex items-center justify-center font-mono text-[11px]"
                style={capsuleStyle}
              >
                Active Refraction Reference Layer
              </div>
            </div>
          </div>
        )}

        {/* Primary Simulated Windows 11 File Explorer Window */}
        <div
          data-testid="explorer-window"
          className="absolute transition-[border-radius,border-color,background-color,box-shadow] duration-200 flex flex-col overflow-hidden"
          style={
            isMaximized
              ? {
                  inset: '0 0 44px 0',
                  backdropFilter: combinedBackdropFilter,
                  WebkitBackdropFilter: combinedBackdropFilter,
                  backgroundColor: optics.backgroundColor,
                  border: 'none',
                  borderRadius: 0,
                  color: optics.textColor,
                }
              : {
                  left: `calc(50% - 340px + ${windowOffset.x}px)`,
                  top: `calc(50% - 216px + ${windowOffset.y}px)`,
                  width: 'min(740px, calc(100% - 32px))',
                  height: '410px',
                  backdropFilter: combinedBackdropFilter,
                  WebkitBackdropFilter: combinedBackdropFilter,
                  backgroundColor: optics.backgroundColor,
                  border: `1.5px solid ${optics.borderColor}`,
                  borderRadius: `${optics.borderRadiusPx}px`,
                  boxShadow:
                    optics.specularTopHighlight !== 'none'
                      ? `${optics.specularTopHighlight}, 0 32px 72px rgba(0, 0, 0, ${darkMode ? 0.52 : 0.2})`
                      : `0 22px 48px rgba(0, 0, 0, ${darkMode ? 0.42 : 0.16})`,
                  color: optics.textColor,
                }
          }
        >
          {/* Pointer-reactive Liquid Specular Caustic & Prismatic Rim */}
          {isLiquid && !isMaximized && (
            <>
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{
                  background:
                    'radial-gradient(560px circle at var(--lg-x) var(--lg-y), rgba(255,255,255,0.18), rgba(165,220,255,0.05) 40%, transparent 70%)',
                }}
              />
              {/* Curved Glass Bevel Specular Arcs */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{
                  borderRadius: `${optics.borderRadiusPx}px`,
                  boxShadow: darkMode
                    ? 'inset 2px 2px 6px rgba(255,255,255,0.22), inset -2px -2px 6px rgba(140,210,255,0.18)'
                    : 'inset 2px 2px 6px rgba(255,255,255,0.85), inset -2px -2px 6px rgba(255,255,255,0.55)',
                }}
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-4 top-0 h-[1.5px]"
                style={{
                  background:
                    'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.92) 28%, rgba(190,235,255,0.95) 54%, rgba(255,255,255,0.65) 80%, transparent 100%)',
                }}
              />
            </>
          )}

          {/* Titlebar & Tabs (Draggable) */}
          <div
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            className={`relative flex items-center justify-between px-3.5 pt-3 pb-2.5 border-b ${isMaximized ? '' : 'cursor-grab active:cursor-grabbing'}`}
            style={{
              borderColor: darkMode ? 'rgba(255,255,255,0.10)' : 'rgba(15,23,42,0.08)',
            }}
          >
            <div className="flex items-center gap-2">
              <div
                className={`flex items-center gap-2 px-3.5 py-1.5 text-xs font-medium border ${
                  isLiquid ? 'rounded-full' : 'rounded-lg'
                }`}
                style={capsuleStyle}
              >
                <Folder className="w-3.5 h-3.5 text-sky-400" />
                <span>Windhawk Mods</span>
              </div>
              <div
                className="flex items-center gap-2 px-3 py-1.5 rounded-full text-xs opacity-75"
                style={{ color: optics.mutedTextColor }}
              >
                <HardDrive className="w-3.5 h-3.5" />
                <span>Local Disk (C:)</span>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                aria-label="Minimize window"
                onClick={() => setIsActive(false)}
                className="w-8 h-7 flex items-center justify-center rounded-full hover:bg-white/20 transition-colors cursor-pointer"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                aria-label={isMaximized ? 'Restore window' : 'Maximize window'}
                onClick={() => setIsMaximized((prev) => !prev)}
                className="w-8 h-7 flex items-center justify-center rounded-full hover:bg-white/20 transition-colors cursor-pointer"
              >
                {isMaximized ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
              </button>
              <button
                type="button"
                aria-label="Reset window position"
                onClick={() => {
                  setIsMaximized(false);
                  setWindowOffset({ x: 0, y: 0 });
                }}
                className="w-8 h-7 flex items-center justify-center rounded-full hover:bg-red-500/80 hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Command Bar (Liquid Glass Floating Capsule Controls) */}
          <div
            className="relative flex items-center justify-between gap-3 px-3.5 py-2 border-b"
            style={{
              borderColor: darkMode ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.08)',
            }}
          >
            <div className="flex items-center gap-2">
              {['New', 'Sort', 'View'].map((label) => (
                <button
                  key={label}
                  type="button"
                  onClick={() => setShowFlyout((prev) => !prev)}
                  className={`px-3.5 py-1 text-xs font-medium border transition-all cursor-pointer ${
                    isLiquid ? 'rounded-full' : 'rounded-md'
                  }`}
                  style={capsuleStyle}
                >
                  {label}
                </button>
              ))}
            </div>

            <div
              className={`flex-1 max-w-xs flex items-center gap-1.5 px-3 py-1 border text-xs font-mono truncate ${
                isLiquid ? 'rounded-full' : 'rounded-md'
              }`}
              style={{
                borderColor: darkMode ? 'rgba(255,255,255,0.18)' : 'rgba(255,255,255,0.85)',
                background: darkMode ? 'rgba(0,0,0,0.22)' : 'rgba(255,255,255,0.48)',
                boxShadow: isLiquid
                  ? 'inset 0 1px 1px rgba(255,255,255,0.22)'
                  : undefined,
              }}
            >
              <Monitor className="w-3.5 h-3.5 shrink-0 opacity-75" />
              <ChevronRight className="w-3 h-3 shrink-0 opacity-50" />
              <span className="truncate">C:\ProgramData\Windhawk\ModsSource</span>
            </div>
          </div>

          {/* Body: Sidebar + File Table */}
          <div className="relative flex-1 grid grid-cols-[160px_1fr] min-h-0">
            <aside
              className="p-2.5 border-r space-y-1 text-xs"
              style={{
                borderColor: darkMode ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.08)',
              }}
            >
              {[
                { icon: Monitor, label: 'Desktop', active: false },
                { icon: Download, label: 'Downloads', active: false },
                { icon: FileText, label: 'Documents', active: false },
                { icon: Folder, label: 'Windhawk Mods', active: true },
                { icon: HardDrive, label: 'Local Disk (C:)', active: false },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.label}
                    className={`flex items-center gap-2 px-3 py-1.5 transition-colors ${
                      isLiquid ? 'rounded-full' : 'rounded-md'
                    }`}
                    style={
                      item.active
                        ? isLiquid
                          ? {
                              ...capsuleStyle,
                              background: config.accentColorControls
                                ? darkMode
                                  ? 'linear-gradient(180deg, rgba(80,185,255,0.34) 0%, rgba(56,155,240,0.16) 100%)'
                                  : 'linear-gradient(180deg, rgba(255,255,255,0.92) 0%, rgba(219,234,254,0.65) 100%)'
                                : capsuleStyle.background,
                            }
                          : {
                              background: config.accentColorControls
                                ? darkMode
                                  ? 'rgba(56, 189, 248, 0.22)'
                                  : 'rgba(37, 99, 235, 0.14)'
                                : darkMode
                                  ? 'rgba(255,255,255,0.12)'
                                  : 'rgba(15,23,42,0.08)',
                            }
                        : undefined
                    }
                  >
                    <Icon className="w-3.5 h-3.5 shrink-0 opacity-85" />
                    <span className="truncate">{item.label}</span>
                  </div>
                );
              })}
            </aside>

            <div className="p-2.5 overflow-y-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr
                    className="border-b"
                    style={{
                      borderColor: darkMode ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.08)',
                      color: optics.mutedTextColor,
                    }}
                  >
                    <th className="py-1.5 px-2 font-medium">Name</th>
                    <th className="py-1.5 px-2 font-medium hidden sm:table-cell">Date modified</th>
                    <th className="py-1.5 px-2 font-medium text-right">Size</th>
                  </tr>
                </thead>
                <tbody>
                  {SAMPLE_FILES.map((file, idx) => {
                    const isSelected = selectedRow === idx;
                    return (
                      <tr
                        key={file.name}
                        onClick={() => setSelectedRow(idx)}
                        className="cursor-pointer transition-colors"
                        style={{
                          background: isSelected
                            ? config.accentColorControls
                              ? darkMode
                                ? 'rgba(56, 189, 248, 0.24)'
                                : 'rgba(37, 99, 235, 0.14)'
                              : darkMode
                                ? 'rgba(255,255,255,0.10)'
                                : 'rgba(15,23,42,0.08)'
                            : 'transparent',
                        }}
                      >
                        <td className="py-2 px-2 rounded-l-lg">
                          <div className="flex items-center gap-2">
                            <FileCode2 className="w-3.5 h-3.5 shrink-0 text-sky-400" />
                            <span className="truncate max-w-[230px] font-medium">{file.name}</span>
                          </div>
                        </td>
                        <td className="py-2 px-2 font-mono text-[11px] opacity-80 hidden sm:table-cell">
                          {file.modified}
                        </td>
                        <td className="py-2 px-2 font-mono text-[11px] text-right rounded-r-lg opacity-85">
                          {file.size}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Simulated Win32 Context Menu Flyout */}
        {showFlyout && (
          <div
            data-testid="flyout-preview"
            className="absolute right-8 bottom-16 w-52 p-1.5 transition-all duration-200 overflow-hidden"
            style={
              config.flyoutsEffects
                ? {
                    backdropFilter: combinedBackdropFilter,
                    WebkitBackdropFilter: combinedBackdropFilter,
                    backgroundColor: optics.backgroundColor,
                    border: `1.5px solid ${optics.borderColor}`,
                    borderRadius: isLiquid ? '18px' : '10px',
                    boxShadow:
                      optics.specularTopHighlight !== 'none'
                        ? `${optics.specularTopHighlight}, 0 24px 48px rgba(0, 0, 0, 0.42)`
                        : '0 14px 28px rgba(0, 0, 0, 0.3)',
                    color: optics.textColor,
                  }
                : {
                    backgroundColor: darkMode ? '#24262b' : '#ffffff',
                    border: `1px solid ${darkMode ? '#383b42' : '#d1d5db'}`,
                    borderRadius: '6px',
                    boxShadow: '0 10px 24px rgba(0,0,0,0.22)',
                    color: darkMode ? '#f1f5f9' : '#0f172a',
                  }
            }
          >
            {['Open in Windhawk', 'Compile Mod', 'Copy as path', 'Properties'].map((item, i) => (
              <button
                key={item}
                type="button"
                onClick={() => setShowFlyout(false)}
                className={`w-full text-left px-3 py-1.5 text-xs transition-colors cursor-pointer flex items-center justify-between ${
                  isLiquid ? 'rounded-full' : 'rounded-md'
                }`}
                style={
                  i === 1
                    ? isLiquid
                      ? {
                          border: '1px solid rgba(255,255,255,0.35)',
                          background: config.accentColorControls
                            ? darkMode
                              ? 'linear-gradient(180deg, rgba(80,185,255,0.34) 0%, rgba(56,155,240,0.16) 100%)'
                              : 'linear-gradient(180deg, rgba(255,255,255,0.9) 0%, rgba(219,234,254,0.65) 100%)'
                            : 'rgba(255,255,255,0.14)',
                        }
                      : {
                          background: config.accentColorControls
                            ? darkMode
                              ? 'rgba(56, 189, 248, 0.25)'
                              : 'rgba(37, 99, 235, 0.15)'
                            : darkMode
                              ? 'rgba(255,255,255,0.12)'
                              : 'rgba(15,23,42,0.08)',
                        }
                    : undefined
                }
              >
                <span>{item}</span>
              </button>
            ))}
          </div>
        )}

        {/* Simulated Windows 11 Taskbar */}
        <div
          className="absolute inset-x-0 bottom-0 h-11 flex items-center justify-between px-4 border-t"
          style={{
            backdropFilter: isLiquid ? 'blur(18px) saturate(200%)' : 'blur(24px) saturate(150%)',
            WebkitBackdropFilter: isLiquid ? 'blur(18px) saturate(200%)' : 'blur(24px) saturate(150%)',
            backgroundColor: darkMode ? 'rgba(10, 14, 22, 0.48)' : 'rgba(248, 250, 254, 0.56)',
            borderColor: darkMode ? 'rgba(255,255,255,0.16)' : 'rgba(255,255,255,0.85)',
            color: darkMode ? '#E2E8F0' : '#1E293B',
          }}
        >
          <span className="text-[11px] font-medium opacity-85">Windows 11 DWM Preview</span>
          <span className="text-[11px] font-mono opacity-85">Move cursor or drag titlebar to see optical refraction</span>
        </div>
      </div>

      {/* Unboxed Optical Readout Strip */}
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-600 px-1 tabular-nums">
        <span className="font-medium text-slate-900">{backdropLabel}</span>
        <span aria-hidden="true">·</span>
        <span>
          Tint <code className="font-mono text-slate-800">{optics.effectiveTintHex}</code>
        </span>
        <span aria-hidden="true">·</span>
        <span>
          Specular Rim <code className="font-mono text-slate-800">{optics.effectiveRimHex}</code>
        </span>
        <span aria-hidden="true">·</span>
        <span>Unfocused Blur: {optics.isLiveBlur ? 'Live' : 'Static'}</span>
        <span aria-hidden="true">·</span>
        <span>Bevel Refraction: {optics.useRefractionFilter ? `${optics.refractionScalePx}px` : 'Off'}</span>
        <span aria-hidden="true">·</span>
        <span>Corner Radius: {optics.borderRadiusPx}px</span>
      </div>
    </section>
  );
};
