import React, { useState } from 'react';
import { Plus, Trash2, Copy, Check } from 'lucide-react';
import {
  BACKDROP_OPTIONS,
  BackdropMode,
  CornerStyle,
  LIQUID_GLASS_PRESETS,
  LiquidGlassClarity,
  ModStudioConfig,
  normalizeHexArgb,
  normalizeRimHex,
} from '../lib/windhawkConfig';

interface ConfigSidebarProps {
  config: ModStudioConfig;
  onChange: (next: ModStudioConfig) => void;
  onCopyJson: () => void;
  copiedJson: boolean;
}

export const ConfigSidebar: React.FC<ConfigSidebarProps> = ({
  config,
  onChange,
  onCopyJson,
  copiedJson,
}) => {
  const [newProc, setNewProc] = useState('');
  const [newProcBackdrop, setNewProcBackdrop] = useState<BackdropMode>('none');

  const currentAlphaHex = normalizeHexArgb(config.liquidGlassTint, 0x0d).slice(0, 2);
  const currentAlphaPct = Math.round((parseInt(currentAlphaHex, 16) / 255) * 100);

  const handleAlphaSlider = (pct: number) => {
    const byteVal = Math.max(0x0d, Math.min(0x99, Math.round((pct / 100) * 255)));
    const alphaHex = byteVal.toString(16).padStart(2, '0').toUpperCase();
    const rgb = normalizeHexArgb(config.liquidGlassTint, 0x0d).slice(2);
    onChange({
      ...config,
      liquidGlassAutoTheme: false,
      liquidGlassTint: `${alphaHex}${rgb}`,
    });
  };

  const handleAddRule = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newProc.trim();
    if (!trimmed) return;
    onChange({
      ...config,
      ruledPrograms: [
        ...config.ruledPrograms,
        {
          id: `rule-${Date.now()}`,
          target: trimmed,
          themeBackground: false,
          accentColorControls: false,
          backdropType: newProcBackdrop,
        },
      ],
    });
    setNewProc('');
  };

  return (
    <aside
      aria-label="Mod Configuration Workbench"
      className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col gap-6"
    >
      {/* Section 1: Backdrop Effect */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-semibold text-slate-900">Background Effect</h2>
          <button
            type="button"
            onClick={onCopyJson}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {copiedJson ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copiedJson ? 'JSON Copied' : 'Copy JSON'}</span>
          </button>
        </div>

        <div className="grid grid-cols-2 gap-1.5">
          {BACKDROP_OPTIONS.map((opt) => {
            const active = config.backdropType === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => onChange({ ...config, backdropType: opt.id })}
                className={`px-3 py-2 text-left rounded-lg border text-xs font-medium transition-colors cursor-pointer truncate ${
                  active
                    ? 'border-blue-600 bg-blue-50 text-blue-900'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
                title={opt.summary}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
        <p className="mt-2 text-xs text-slate-500 leading-relaxed">
          {BACKDROP_OPTIONS.find((o) => o.id === config.backdropType)?.summary}
        </p>
      </div>

      {/* Section 2: Liquid Glass Optics */}
      {config.backdropType === 'liquid_glass' && (
        <div className="pt-5 border-t border-slate-200 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">Liquid Glass Optics</h2>
              <p className="text-xs text-slate-500">macOS crystal clarity &amp; edge refraction</p>
            </div>
            <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer whitespace-nowrap shrink-0">
              <input
                type="checkbox"
                checked={config.liquidGlassAutoTheme}
                onChange={(e) =>
                  onChange({ ...config, liquidGlassAutoTheme: e.target.checked })
                }
                className="w-4 h-4 accent-blue-600 rounded"
              />
              <span>Auto Light/Dark</span>
            </label>
          </div>

          {/* Optical Clarity Selector */}
          <div>
            <span className="block text-xs font-medium text-slate-700 mb-1.5">Optical Clarity</span>
            <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 rounded-lg">
              {[
                { id: 'clear' as const, label: 'Clear Water' },
                { id: 'crystal' as const, label: 'Crystal' },
                { id: 'frosted' as const, label: 'Frosted' },
              ].map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() =>
                    onChange({
                      ...config,
                      liquidGlassAutoTheme: true,
                      liquidGlassClarity: item.id as LiquidGlassClarity,
                    })
                  }
                  className={`py-1.5 px-2 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                    config.liquidGlassClarity === item.id
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          {/* Edge Bevel Refraction Slider (Preview Optical Lens) */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label htmlFor="refraction-slider" className="text-xs font-medium text-slate-700">
                Bevel Lens Refraction (Preview)
              </label>
              <span className="text-xs font-mono text-slate-500 tabular-nums">
                {config.liquidGlassRefraction}%
              </span>
            </div>
            <input
              id="refraction-slider"
              type="range"
              min={0}
              max={100}
              value={config.liquidGlassRefraction}
              onChange={(e) =>
                onChange({ ...config, liquidGlassRefraction: Number(e.target.value) })
              }
              className="w-full accent-blue-600 cursor-pointer"
            />
          </div>

          {/* Presets */}
          <div>
            <span className="block text-xs font-medium text-slate-700 mb-1.5">Material Presets</span>
            <div className="grid grid-cols-2 gap-1.5">
              {LIQUID_GLASS_PRESETS.map((preset) => (
                <button
                  key={preset.name}
                  type="button"
                  onClick={() =>
                    onChange({
                      ...config,
                      liquidGlassAutoTheme: false,
                      liquidGlassClarity: preset.clarity,
                      liquidGlassTint: preset.tintArgb,
                      liquidGlassRimColor: preset.rimHex,
                    })
                  }
                  className="px-2.5 py-1.5 text-left text-xs font-medium rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-800 transition-colors cursor-pointer truncate"
                >
                  {preset.name}
                </button>
              ))}
            </div>
          </div>

          {/* Custom Tint & Alpha */}
          <div className={config.liquidGlassAutoTheme ? 'opacity-60' : ''}>
            <div className="flex items-center justify-between mb-1">
              <label htmlFor="tint-hex-input" className="text-xs font-medium text-slate-700">
                Crystal Tint (ARGB Hex)
              </label>
              <span className="text-xs font-mono text-slate-500 tabular-nums">
                Opacity {currentAlphaPct}%
              </span>
            </div>
            <div className="flex items-center gap-2 mb-2">
              <input
                id="tint-hex-input"
                type="text"
                value={config.liquidGlassTint}
                onChange={(e) =>
                  onChange({
                    ...config,
                    liquidGlassAutoTheme: false,
                    liquidGlassTint: e.target.value.toUpperCase(),
                  })
                }
                onBlur={() =>
                  onChange({
                    ...config,
                    liquidGlassTint: normalizeHexArgb(config.liquidGlassTint, 0x0d),
                  })
                }
                className="flex-1 px-2.5 py-1.5 text-xs font-mono border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="140E1420"
              />
            </div>
            <input
              aria-label="Crystal tint opacity"
              type="range"
              min={5}
              max={60}
              value={currentAlphaPct}
              onChange={(e) => handleAlphaSlider(Number(e.target.value))}
              className="w-full accent-blue-600 cursor-pointer"
            />
          </div>

          {/* Specular Rim Color */}
          <div className={config.liquidGlassAutoTheme ? 'opacity-60' : ''}>
            <div className="flex items-center justify-between mb-1">
              <label htmlFor="rim-hex-input" className="text-xs font-medium text-slate-700">
                Specular Rim (DWMWA_BORDER_COLOR)
              </label>
              <button
                type="button"
                onClick={() =>
                  onChange({
                    ...config,
                    liquidGlassAutoTheme: false,
                    liquidGlassRimColor: 'default',
                  })
                }
                className="text-xs text-blue-600 hover:underline cursor-pointer"
              >
                Use Default
              </button>
            </div>
            <input
              id="rim-hex-input"
              type="text"
              value={config.liquidGlassRimColor}
              onChange={(e) =>
                onChange({
                  ...config,
                  liquidGlassAutoTheme: false,
                  liquidGlassRimColor: e.target.value.toUpperCase(),
                })
              }
              onBlur={() =>
                onChange({
                  ...config,
                  liquidGlassRimColor: normalizeRimHex(config.liquidGlassRimColor),
                })
              }
              className="w-full px-2.5 py-1.5 text-xs font-mono border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="DCECF4FF"
            />
          </div>

          {/* Corner Style */}
          <div>
            <label htmlFor="corner-style-select" className="block text-xs font-medium text-slate-700 mb-1">
              Corner Curvature
            </label>
            <select
              id="corner-style-select"
              value={config.liquidGlassCornerStyle}
              onChange={(e) =>
                onChange({
                  ...config,
                  liquidGlassCornerStyle: e.target.value as CornerStyle,
                })
              }
              className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="round">Rounded (macOS Style)</option>
              <option value="round_small">Subtle Rounded</option>
              <option value="default">System Default</option>
            </select>
          </div>
        </div>
      )}

      {/* AccentBlurBehind input if classic blur selected */}
      {config.backdropType === 'acrylicblur' && (
        <div className="pt-5 border-t border-slate-200">
          <label htmlFor="blur-hex-input" className="block text-xs font-medium text-slate-700 mb-1">
            AccentBlurBehind Color Blend (ARGB Hex)
          </label>
          <input
            id="blur-hex-input"
            type="text"
            value={config.accentBlurBehindColor}
            onChange={(e) =>
              onChange({ ...config, accentBlurBehindColor: e.target.value.toUpperCase() })
            }
            className="w-full px-2.5 py-1.5 text-xs font-mono border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="3A232323"
          />
        </div>
      )}

      {/* Section 3: Theme & Flyout Hooks */}
      <div className="pt-5 border-t border-slate-200 space-y-2.5">
        <h2 className="text-sm font-semibold text-slate-900">Theme &amp; Flyout Rendering</h2>
        {[
          {
            key: 'themeBackground' as const,
            label: 'Windows theme custom rendering',
            hint: 'D2D liquid-pill controls & alpha-composited text',
          },
          {
            key: 'accentColorControls' as const,
            label: 'Windows theme accent colorizer',
            hint: 'Applies system accent tint to active UI elements',
          },
          {
            key: 'flyoutsEffects' as const,
            label: 'Flyout effects',
            hint: 'Applies glass & rounded corners to Win32 context menus',
          },
          {
            key: 'sysColors' as const,
            label: 'New system colors (SetSysColors)',
            hint: 'Global color blend; use Process Rules for exclusions',
          },
        ].map((item) => (
          <label
            key={item.key}
            className="flex items-start gap-2.5 text-xs cursor-pointer py-0.5"
          >
            <input
              type="checkbox"
              checked={config[item.key]}
              onChange={(e) => onChange({ ...config, [item.key]: e.target.checked })}
              className="mt-0.5 w-4 h-4 accent-blue-600 rounded shrink-0"
            />
            <div>
              <div className="font-medium text-slate-800">{item.label}</div>
              <div className="text-slate-500">{item.hint}</div>
            </div>
          </label>
        ))}
      </div>

      {/* Section 4: Process Rules */}
      <div className="pt-5 border-t border-slate-200 space-y-3">
        <div>
          <h2 className="text-sm font-semibold text-slate-900">Process Rules</h2>
          <p className="text-xs text-slate-500">Per-application overrides or exclusions</p>
        </div>

        <ul className="space-y-1.5">
          {config.ruledPrograms.map((rule) => (
            <li
              key={rule.id}
              className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50 text-xs"
            >
              <div className="min-w-0">
                <div className="font-mono font-medium text-slate-800 truncate">{rule.target}</div>
                <div className="text-[11px] text-slate-500">
                  Effect: {rule.backdropType}
                </div>
              </div>
              <button
                type="button"
                aria-label={`Remove rule for ${rule.target}`}
                onClick={() =>
                  onChange({
                    ...config,
                    ruledPrograms: config.ruledPrograms.filter((r) => r.id !== rule.id),
                  })
                }
                className="p-1 text-slate-400 hover:text-red-600 transition-colors cursor-pointer shrink-0"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </li>
          ))}
        </ul>

        <form onSubmit={handleAddRule} className="flex items-center gap-1.5">
          <input
            type="text"
            aria-label="Process executable name"
            value={newProc}
            onChange={(e) => setNewProc(e.target.value)}
            placeholder="e.g. mspaint.exe"
            className="flex-1 min-w-0 px-2.5 py-1.5 text-xs font-mono border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <select
            aria-label="Rule backdrop effect"
            value={newProcBackdrop}
            onChange={(e) => setNewProcBackdrop(e.target.value as BackdropMode)}
            className="px-2 py-1.5 text-xs border border-slate-300 rounded-lg bg-white"
          >
            <option value="none">Default (Exclude)</option>
            <option value="liquid_glass">Liquid Glass</option>
            <option value="mica">Mica</option>
          </select>
          <button
            type="submit"
            aria-label="Add process rule"
            className="p-1.5 bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
          >
            <Plus className="w-4 h-4" />
          </button>
        </form>
      </div>
    </aside>
  );
};
