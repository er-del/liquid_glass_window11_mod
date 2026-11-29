export type BackdropMode =
  | 'liquid_glass'
  | 'acrylicblur'
  | 'acrylicsystem'
  | 'mica'
  | 'mica_tabbed'
  | 'none';

export type CornerStyle = 'round' | 'round_small' | 'default';
export type LiquidGlassClarity = 'clear' | 'crystal' | 'frosted';

export interface ProcessRule {
  id: string;
  target: string;
  themeBackground: boolean;
  accentColorControls: boolean;
  backdropType: BackdropMode;
}

export interface ModStudioConfig {
  backdropType: BackdropMode;
  liquidGlassAutoTheme: boolean;
  liquidGlassClarity: LiquidGlassClarity;
  liquidGlassRefraction: number; // 0..100 preview lens refraction intensity
  liquidGlassTint: string; // 8-char ARGB hex e.g. 140E1420
  liquidGlassRimColor: string; // 8-char ARGB or 6-char RGB hex or "default"
  liquidGlassCornerStyle: CornerStyle;
  accentBlurBehindColor: string;
  themeBackground: boolean;
  accentColorControls: boolean;
  sysColors: boolean;
  flyoutsEffects: boolean;
  ruledPrograms: ProcessRule[];
}

export interface PreviewOptics {
  backdropFilter: string;
  backgroundColor: string;
  borderColor: string;
  specularTopHighlight: string;
  innerBottomRim: string;
  borderRadiusPx: number;
  textColor: string;
  mutedTextColor: string;
  isLiveBlur: boolean;
  useRefractionFilter: boolean;
  refractionScalePx: number;
  effectiveTintHex: string;
  effectiveRimHex: string;
}

export const BACKDROP_OPTIONS: Array<{
  id: BackdropMode;
  label: string;
  summary: string;
}> = [
  {
    id: 'liquid_glass',
    label: 'Liquid Glass',
    summary: 'Apple macOS crystal lens translucency with beveled specular meniscus and live unfocused blur.',
  },
  {
    id: 'acrylicblur',
    label: 'Blur (Accent)',
    summary: 'Classic Windows AccentBlurBehind composition blur with customizable ARGB tint.',
  },
  {
    id: 'acrylicsystem',
    label: 'Acrylic',
    summary: 'Windows 11 SystemBackdrop transient acrylic; turns opaque gray when unfocused.',
  },
  {
    id: 'mica',
    label: 'Mica',
    summary: 'Subtle wallpaper-sampled ambient tint without behind-window refraction.',
  },
  {
    id: 'mica_tabbed',
    label: 'MicaAlt',
    summary: 'Higher-contrast tabbed Mica material for multi-tab shells.',
  },
  {
    id: 'none',
    label: 'Default (Off)',
    summary: 'Native Windows 11 window surface with no backdrop modification.',
  },
];

export const LIQUID_GLASS_PRESETS: Array<{
  name: string;
  tintArgb: string;
  rimHex: string;
  clarity: LiquidGlassClarity;
}> = [
  {
    name: 'Clear Water',
    tintArgb: '0E0C121C',
    rimHex: 'FFEEF6FF',
    clarity: 'clear',
  },
  {
    name: 'Apple Crystal',
    tintArgb: '140E1420',
    rimHex: 'DCECF4FF',
    clarity: 'crystal',
  },
  {
    name: 'Daylight Quartz',
    tintArgb: '1CF8FBFF',
    rimHex: 'FFFFFFFF',
    clarity: 'crystal',
  },
  {
    name: 'Deep Frost',
    tintArgb: '28121824',
    rimHex: 'DCE0EEFF',
    clarity: 'frosted',
  },
];

export const DEFAULT_CONFIG: ModStudioConfig = {
  backdropType: 'liquid_glass',
  liquidGlassAutoTheme: true,
  liquidGlassClarity: 'clear',
  liquidGlassRefraction: 72,
  liquidGlassTint: '0E0C121C',
  liquidGlassRimColor: 'FFFFFFFF',
  liquidGlassCornerStyle: 'round',
  accentBlurBehindColor: '3A232323',
  themeBackground: true,
  accentColorControls: true,
  sysColors: true,
  flyoutsEffects: true,
  ruledPrograms: [
    {
      id: 'rule-mspaint',
      target: 'mspaint.exe',
      themeBackground: false,
      accentColorControls: false,
      backdropType: 'none',
    },
  ],
};

/**
 * Normalizes a 6 or 8 digit hex string to uppercase 8-char AARRGGBB.
 * Enforces minimum alpha (default 0x0D) so Windows 11 DWM never collapses acrylic blur to solid black.
 */
export function normalizeHexArgb(input: string, minAlpha = 0x0d, fallback = '140E1420'): string {
  const cleaned = input.trim().replace(/^#/, '').toUpperCase();
  if (!/^[0-9A-F]{6}$|^[0-9A-F]{8}$/.test(cleaned)) {
    return fallback;
  }
  const full = cleaned.length === 6 ? `FF${cleaned}` : cleaned;
  let alpha = parseInt(full.slice(0, 2), 16);
  if (alpha < minAlpha) {
    alpha = minAlpha;
  }
  return `${alpha.toString(16).padStart(2, '0').toUpperCase()}${full.slice(2)}`;
}

export function normalizeRimHex(input: string, fallback = 'DCECF4FF'): string {
  const trimmed = input.trim();
  if (trimmed.toLowerCase() === 'default' || trimmed.toLowerCase() === 'none') {
    return 'default';
  }
  const cleaned = trimmed.replace(/^#/, '').toUpperCase();
  if (/^[0-9A-F]{6}$/.test(cleaned)) {
    return `FF${cleaned}`;
  }
  if (/^[0-9A-F]{8}$/.test(cleaned)) {
    return cleaned;
  }
  return fallback;
}

export function argbToCssRgba(argbHex: string, minAlpha = 0): string {
  const norm = normalizeHexArgb(argbHex, minAlpha);
  const a = parseInt(norm.slice(0, 2), 16) / 255;
  const r = parseInt(norm.slice(2, 4), 16);
  const g = parseInt(norm.slice(4, 6), 16);
  const b = parseInt(norm.slice(6, 8), 16);
  return `rgba(${r}, ${g}, ${b}, ${a.toFixed(3)})`;
}

export function parseRimRgb(rimHex: string, isActive: boolean): { rgb: string; hex: string } | null {
  const norm = normalizeRimHex(rimHex);
  if (norm === 'default') return null;
  const rawR = parseInt(norm.slice(2, 4), 16);
  const rawG = parseInt(norm.slice(4, 6), 16);
  const rawB = parseInt(norm.slice(6, 8), 16);
  const scale = isActive ? 1 : 0.62;
  const r = Math.round(rawR * scale);
  const g = Math.round(rawG * scale);
  const b = Math.round(rawB * scale);
  const hex =
    r.toString(16).padStart(2, '0').toUpperCase() +
    g.toString(16).padStart(2, '0').toUpperCase() +
    b.toString(16).padStart(2, '0').toUpperCase();
  return { rgb: `rgb(${r}, ${g}, ${b})`, hex };
}

export function computePreviewOptics(
  config: ModStudioConfig,
  darkMode: boolean,
  isActive: boolean,
  isMaximized: boolean
): PreviewOptics {
  const borderRadiusPx = isMaximized
    ? 0
    : config.liquidGlassCornerStyle === 'round'
      ? 22
      : config.liquidGlassCornerStyle === 'round_small'
        ? 8
        : 8;

  const textColor = darkMode ? '#F8FAFC' : '#0F172A';
  const mutedTextColor = darkMode ? '#CBD5E1' : '#334155';

  if (config.backdropType === 'liquid_glass') {
    const effectiveTintHex = config.liquidGlassAutoTheme
      ? darkMode
        ? config.liquidGlassClarity === 'clear'
          ? isActive
            ? '0E0A121E'
            : '0D0A101A'
          : config.liquidGlassClarity === 'frosted'
            ? isActive
              ? '28121824'
              : '22121620'
            : isActive
              ? '160E1420'
              : '130C121C'
        : config.liquidGlassClarity === 'clear'
          ? isActive
            ? '12FFFFFF'
            : '0FF8FAFF'
          : config.liquidGlassClarity === 'frosted'
            ? isActive
              ? '32F5F9FF'
              : '2AEEF4FA'
            : isActive
              ? '1CF7FBFF'
              : '18EEF4F8'
      : normalizeHexArgb(config.liquidGlassTint, 0x0d);

    const effectiveRimHex = config.liquidGlassAutoTheme
      ? darkMode
        ? isActive
          ? 'FFEEF6FF'
          : 'FF808EA4'
        : isActive
          ? 'FFFFFFFF'
          : 'FFD4DEEC'
      : normalizeRimHex(config.liquidGlassRimColor);

    const rim = isMaximized
      ? null
      : config.liquidGlassAutoTheme
        ? parseRimRgb(effectiveRimHex, true)
        : parseRimRgb(effectiveRimHex, isActive);

    const blurPx =
      config.liquidGlassClarity === 'clear'
        ? 9
        : config.liquidGlassClarity === 'frosted'
          ? 22
          : 14;

    const refractionScalePx = isMaximized ? 0 : Math.round((config.liquidGlassRefraction / 100) * 38);

    return {
      backdropFilter: `blur(${blurPx}px) saturate(215%) contrast(1.06) brightness(${darkMode ? 1.08 : 1.04})`,
      backgroundColor: argbToCssRgba(effectiveTintHex, 0x0d),
      borderColor: rim ? rim.rgb : 'transparent',
      specularTopHighlight: darkMode
        ? 'inset 0 1.5px 1px rgba(255, 255, 255, 0.55), inset 0 -1.5px 2px rgba(175, 220, 255, 0.24), inset 0 0 0 2.5px rgba(8, 14, 26, 0.34), inset 0 12px 24px -10px rgba(255, 255, 255, 0.16)'
        : 'inset 0 1.5px 1px rgba(255, 255, 255, 0.96), inset 0 -1.5px 2px rgba(255, 255, 255, 0.72), inset 0 0 0 2.5px rgba(15, 23, 42, 0.08), inset 0 14px 26px -10px rgba(255, 255, 255, 0.65)',
      innerBottomRim: darkMode ? 'rgba(186, 224, 255, 0.32)' : 'rgba(255, 255, 255, 0.85)',
      borderRadiusPx,
      textColor,
      mutedTextColor,
      isLiveBlur: true,
      useRefractionFilter: !isMaximized && refractionScalePx > 0,
      refractionScalePx,
      effectiveTintHex,
      effectiveRimHex: rim ? rim.hex : 'NONE',
    };
  }

  if (config.backdropType === 'acrylicblur') {
    const tint = normalizeHexArgb(config.accentBlurBehindColor, 0x04, '3A232323');
    return {
      backdropFilter: 'blur(22px) saturate(120%)',
      backgroundColor: argbToCssRgba(tint, 0x04),
      borderColor: isMaximized ? 'transparent' : darkMode ? 'rgba(255,255,255,0.14)' : 'rgba(15,23,42,0.14)',
      specularTopHighlight: 'none',
      innerBottomRim: 'transparent',
      borderRadiusPx: isMaximized ? 0 : 8,
      textColor,
      mutedTextColor,
      isLiveBlur: true,
      useRefractionFilter: false,
      refractionScalePx: 0,
      effectiveTintHex: tint,
      effectiveRimHex: 'DEFAULT',
    };
  }

  if (config.backdropType === 'acrylicsystem') {
    return {
      backdropFilter: isActive ? 'blur(24px) saturate(140%)' : 'none',
      backgroundColor: isActive
        ? darkMode
          ? 'rgba(32, 34, 40, 0.64)'
          : 'rgba(244, 246, 250, 0.68)'
        : darkMode
          ? '#202227'
          : '#F3F4F6',
      borderColor: isMaximized ? 'transparent' : darkMode ? 'rgba(255,255,255,0.12)' : 'rgba(15,23,42,0.12)',
      specularTopHighlight: 'none',
      innerBottomRim: 'transparent',
      borderRadiusPx: isMaximized ? 0 : 8,
      textColor,
      mutedTextColor,
      isLiveBlur: isActive,
      useRefractionFilter: false,
      refractionScalePx: 0,
      effectiveTintHex: isActive ? 'A3202228' : 'FF202227',
      effectiveRimHex: 'DEFAULT',
    };
  }

  if (config.backdropType === 'mica' || config.backdropType === 'mica_tabbed') {
    const isTabbed = config.backdropType === 'mica_tabbed';
    return {
      backdropFilter: 'blur(6px)',
      backgroundColor: darkMode
        ? isTabbed
          ? 'rgba(22, 26, 36, 0.88)'
          : 'rgba(28, 32, 42, 0.90)'
        : isTabbed
          ? 'rgba(235, 240, 248, 0.90)'
          : 'rgba(245, 247, 250, 0.92)',
      borderColor: isMaximized ? 'transparent' : darkMode ? 'rgba(255,255,255,0.10)' : 'rgba(15,23,42,0.10)',
      specularTopHighlight: 'none',
      innerBottomRim: 'transparent',
      borderRadiusPx: isMaximized ? 0 : 8,
      textColor,
      mutedTextColor,
      isLiveBlur: false,
      useRefractionFilter: false,
      refractionScalePx: 0,
      effectiveTintHex: darkMode ? 'E61C202A' : 'EBF5F7FA',
      effectiveRimHex: 'DEFAULT',
    };
  }

  return {
    backdropFilter: 'none',
    backgroundColor: darkMode ? '#181B22' : '#FFFFFF',
    borderColor: isMaximized ? 'transparent' : darkMode ? 'rgba(255,255,255,0.12)' : 'rgba(15,23,42,0.15)',
    specularTopHighlight: 'none',
    innerBottomRim: 'transparent',
    borderRadiusPx: isMaximized ? 0 : 8,
    textColor,
    mutedTextColor,
    isLiveBlur: false,
    useRefractionFilter: false,
    refractionScalePx: 0,
    effectiveTintHex: darkMode ? 'FF181B22' : 'FFFFFFFF',
    effectiveRimHex: 'DEFAULT',
  };
}

export function generateWindhawkSettingsJson(config: ModStudioConfig): string {
  const obj: Record<string, unknown> = {
    'RenderingMod.ThemeBackground': config.themeBackground ? 1 : 0,
    'RenderingMod.SysColors': config.sysColors ? 1 : 0,
    'RenderingMod.AccentColorControls': config.accentColorControls ? 1 : 0,
    'BackgroundEffects.type': config.backdropType,
    'BackgroundEffects.AccentBlurBehind': normalizeHexArgb(config.accentBlurBehindColor, 0x00, '3A232323'),
    'BackgroundEffects.LiquidGlassAutoTheme': config.liquidGlassAutoTheme ? 1 : 0,
    'BackgroundEffects.LiquidGlassClarity': config.liquidGlassClarity,
    'BackgroundEffects.LiquidGlassTint': normalizeHexArgb(config.liquidGlassTint, 0x0d, '140E1420'),
    'BackgroundEffects.LiquidGlassRimColor': normalizeRimHex(config.liquidGlassRimColor),
    'BackgroundEffects.LiquidGlassCornerStyle': config.liquidGlassCornerStyle,
    FlyoutsEffects: config.flyoutsEffects ? 1 : 0,
  };

  config.ruledPrograms.forEach((rule, idx) => {
    obj[`RuledPrograms[${idx}].target`] = rule.target;
    obj[`RuledPrograms[${idx}].RenderingMod.ThemeBackground`] = rule.themeBackground ? 1 : 0;
    obj[`RuledPrograms[${idx}].RenderingMod.AccentColorControls`] = rule.accentColorControls ? 1 : 0;
    obj[`RuledPrograms[${idx}].BackgroundEffects.type`] = rule.backdropType;
  });

  return JSON.stringify(obj, null, 2);
}

/**
 * Injects the user's current studio settings as the compiled defaults inside the .wh.cpp YAML block.
 */
export function customizeWhCppSource(baseCpp: string, config: ModStudioConfig): string {
  const boolStr = (v: boolean) => (v ? 'TRUE' : 'FALSE');
  let out = baseCpp;

  out = out.replace(
    /^(\s*-\s*ThemeBackground:\s*)(?:TRUE|FALSE)/m,
    `$1${boolStr(config.themeBackground)}`
  );
  out = out.replace(
    /^(\s*-\s*SysColors:\s*)(?:TRUE|FALSE)/m,
    `$1${boolStr(config.sysColors)}`
  );
  out = out.replace(
    /^(\s*-\s*AccentColorControls:\s*)(?:TRUE|FALSE)/m,
    `$1${boolStr(config.accentColorControls)}`
  );
  out = out.replace(
    /^(- BackgroundEffects:\s*\n\s*-\s*type:\s*)\S+/m,
    `$1${config.backdropType}`
  );
  out = out.replace(
    /^(\s*-\s*AccentBlurBehind:\s*)"[0-9A-Fa-f]+"/m,
    `$1"${normalizeHexArgb(config.accentBlurBehindColor, 0x00, '3A232323')}"`
  );
  out = out.replace(
    /^(\s*-\s*LiquidGlassAutoTheme:\s*)(?:TRUE|FALSE)/m,
    `$1${boolStr(config.liquidGlassAutoTheme)}`
  );
  out = out.replace(
    /^(\s*-\s*LiquidGlassClarity:\s*)\S+/m,
    `$1${config.liquidGlassClarity}`
  );
  out = out.replace(
    /^(\s*-\s*LiquidGlassTint:\s*)"[0-9A-Fa-f]+"/m,
    `$1"${normalizeHexArgb(config.liquidGlassTint, 0x0d, '140E1420')}"`
  );
  out = out.replace(
    /^(\s*-\s*LiquidGlassRimColor:\s*)"[^"]*"/m,
    `$1"${normalizeRimHex(config.liquidGlassRimColor)}"`
  );
  out = out.replace(
    /^(\s*-\s*LiquidGlassCornerStyle:\s*)\S+/m,
    `$1${config.liquidGlassCornerStyle}`
  );
  out = out.replace(
    /^(- FlyoutsEffects:\s*)(?:TRUE|FALSE)/m,
    `$1${boolStr(config.flyoutsEffects)}`
  );

  return out;
}

const VALID_BACKDROPS: ReadonlySet<BackdropMode> = new Set([
  'liquid_glass',
  'acrylicblur',
  'acrylicsystem',
  'mica',
  'mica_tabbed',
  'none',
]);

const VALID_CLARITIES: ReadonlySet<LiquidGlassClarity> = new Set([
  'clear',
  'crystal',
  'frosted',
]);

const VALID_CORNERS: ReadonlySet<CornerStyle> = new Set([
  'round',
  'round_small',
  'default',
]);

function parseBoolish(val: unknown): boolean | undefined {
  if (typeof val === 'boolean') return val;
  if (typeof val === 'number') return val !== 0;
  if (typeof val === 'string') {
    const clean = val.trim().replace(/^['"]|['"]$/g, '').toLowerCase();
    if (clean === '1' || clean === 'true' || clean === 'yes') return true;
    if (clean === '0' || clean === 'false' || clean === 'no') return false;
  }
  return undefined;
}

function unquoteScalar(val: string): string {
  return val.trim().replace(/^['"]|['"]$/g, '').trim();
}

/**
 * Parses either Windhawk Settings JSON or Windhawk Settings YAML (including legacy v1.x keys)
 * and merges them into a clean Liquid Glass ModStudioConfig.
 */
export function parseAndMergeWindhawkConfig(
  rawInput: string,
  base: ModStudioConfig = DEFAULT_CONFIG,
  upgradeToLiquidGlass = true
): { config: ModStudioConfig; importedCount: number } {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    return { config: base, importedCount: 0 };
  }

  let next: ModStudioConfig = {
    ...base,
    ruledPrograms: base.ruledPrograms.map((r) => ({ ...r })),
  };
  let importedCount = 0;

  // 1. Try JSON first
  if (trimmed.startsWith('{')) {
    try {
      const obj = JSON.parse(trimmed) as Record<string, unknown>;
      const tb = parseBoolish(obj['RenderingMod.ThemeBackground']);
      if (tb !== undefined) { next.themeBackground = tb; importedCount++; }

      const sc = parseBoolish(obj['RenderingMod.SysColors'] ?? obj['RenderingMod.Syscolors']);
      if (sc !== undefined) { next.sysColors = sc; importedCount++; }

      const ac = parseBoolish(obj['RenderingMod.AccentColorControls']);
      if (ac !== undefined) { next.accentColorControls = ac; importedCount++; }

      const fe = parseBoolish(obj['FlyoutsEffects']);
      if (fe !== undefined) { next.flyoutsEffects = fe; importedCount++; }

      const ab = obj['BackgroundEffects.AccentBlurBehind'];
      if (typeof ab === 'string' && ab.trim()) {
        next.accentBlurBehindColor = normalizeHexArgb(ab, 0x00, next.accentBlurBehindColor);
        importedCount++;
      }

      const bgType = obj['BackgroundEffects.type'];
      if (typeof bgType === 'string' && VALID_BACKDROPS.has(bgType as BackdropMode)) {
        next.backdropType = upgradeToLiquidGlass ? 'liquid_glass' : (bgType as BackdropMode);
        importedCount++;
      }

      const lgAuto = parseBoolish(obj['BackgroundEffects.LiquidGlassAutoTheme']);
      if (lgAuto !== undefined && !upgradeToLiquidGlass) {
        next.liquidGlassAutoTheme = lgAuto;
        importedCount++;
      }

      const clarity = obj['BackgroundEffects.LiquidGlassClarity'];
      if (typeof clarity === 'string' && VALID_CLARITIES.has(clarity as LiquidGlassClarity)) {
        next.liquidGlassClarity = clarity as LiquidGlassClarity;
        importedCount++;
      }

      const tint = obj['BackgroundEffects.LiquidGlassTint'];
      if (typeof tint === 'string' && tint.trim()) {
        // Guard against muddy heavy opacity (>= 0x45) if upgrading to crisp liquid glass
        const normalized = normalizeHexArgb(tint, 0x0d, '0E0C121C');
        const alpha = parseInt(normalized.slice(0, 2), 16);
        next.liquidGlassTint = upgradeToLiquidGlass && alpha > 0x38 ? `0E${normalized.slice(2)}` : normalized;
        importedCount++;
      }

      const rim = obj['BackgroundEffects.LiquidGlassRimColor'];
      if (typeof rim === 'string' && rim.trim()) {
        next.liquidGlassRimColor = normalizeRimHex(rim, next.liquidGlassRimColor);
        importedCount++;
      }

      const corner = obj['BackgroundEffects.LiquidGlassCornerStyle'];
      if (typeof corner === 'string' && VALID_CORNERS.has(corner as CornerStyle)) {
        next.liquidGlassCornerStyle = corner as CornerStyle;
        importedCount++;
      }

      // Parse RuledPrograms[i].*
      const ruleIndices = new Set<number>();
      for (const k of Object.keys(obj)) {
        const m = /^RuledPrograms\[(\d+)\]\./.exec(k);
        if (m) ruleIndices.add(Number(m[1]));
      }
      if (ruleIndices.size > 0) {
        const parsedRules: ProcessRule[] = [];
        for (const idx of Array.from(ruleIndices).sort((a, b) => a - b)) {
          const targetRaw = obj[`RuledPrograms[${idx}].target`];
          if (typeof targetRaw !== 'string' || !targetRaw.trim()) continue;
          const rTb = parseBoolish(obj[`RuledPrograms[${idx}].RenderingMod.ThemeBackground`]) ?? false;
          const rAc = parseBoolish(obj[`RuledPrograms[${idx}].RenderingMod.AccentColorControls`]) ?? false;
          const rTypeRaw = String(obj[`RuledPrograms[${idx}].BackgroundEffects.type`] ?? 'none');
          const rType = VALID_BACKDROPS.has(rTypeRaw as BackdropMode) ? (rTypeRaw as BackdropMode) : 'none';
          parsedRules.push({
            id: `rule-imported-${idx}-${targetRaw.trim()}`,
            target: targetRaw.trim(),
            themeBackground: rTb,
            accentColorControls: rAc,
            backdropType: rType,
          });
          importedCount++;
        }
        if (parsedRules.length > 0) {
          next.ruledPrograms = parsedRules;
        }
      }

      return { config: next, importedCount };
    } catch {
      // Fall through to YAML parser
    }
  }

  // 2. Parse Windhawk YAML settings format
  const lines = trimmed.replace(/\r\n/g, '\n').split('\n');
  let topSection = '';
  let borderEnabled = false;
  let activeBorderHex = '';
  const yamlRules: ProcessRule[] = [];
  let currentRule: ProcessRule | null = null;
  let ruleSubSection = '';

  const flushRule = () => {
    if (currentRule && currentRule.target.trim()) {
      yamlRules.push(currentRule);
    }
    currentRule = null;
  };

  for (const rawLine of lines) {
    if (!rawLine.trim() || rawLine.trim().startsWith('#')) continue;
    const indent = rawLine.search(/\S/);
    const content = rawLine.trim();

    if (indent === 0) {
      flushRule();
      ruleSubSection = '';
      const colonIdx = content.indexOf(':');
      if (colonIdx === -1) continue;
      const key = content.slice(0, colonIdx).trim();
      const val = unquoteScalar(content.slice(colonIdx + 1));
      topSection = key;

      if (key === 'FlyoutsEffects' && val) {
        const b = parseBoolish(val);
        if (b !== undefined) { next.flyoutsEffects = b; importedCount++; }
      } else if (key === 'type' && val && VALID_BACKDROPS.has(val as BackdropMode)) {
        next.backdropType = upgradeToLiquidGlass ? 'liquid_glass' : (val as BackdropMode);
        importedCount++;
      }
      continue;
    }

    if (topSection === 'RenderingMod') {
      const m = /^(\w+):\s*(.*)$/.exec(content);
      if (!m) continue;
      const key = m[1];
      const b = parseBoolish(m[2]);
      if (b === undefined) continue;
      if (key === 'ThemeBackground') { next.themeBackground = b; importedCount++; }
      else if (key === 'SysColors' || key === 'Syscolors') { next.sysColors = b; importedCount++; }
      else if (key === 'AccentColorControls') { next.accentColorControls = b; importedCount++; }
    } else if (topSection === 'BackgroundEffects') {
      const m = /^(\w+):\s*(.*)$/.exec(content);
      if (!m) continue;
      const key = m[1];
      const val = unquoteScalar(m[2]);
      if (key === 'type' && VALID_BACKDROPS.has(val as BackdropMode)) {
        next.backdropType = upgradeToLiquidGlass ? 'liquid_glass' : (val as BackdropMode);
        importedCount++;
      } else if (key === 'AccentBlurBehind' && val) {
        next.accentBlurBehindColor = normalizeHexArgb(val, 0x00, next.accentBlurBehindColor);
        importedCount++;
      } else if (key === 'LiquidGlassClarity' && VALID_CLARITIES.has(val as LiquidGlassClarity)) {
        next.liquidGlassClarity = val as LiquidGlassClarity;
        importedCount++;
      } else if (key === 'LiquidGlassCornerStyle' && VALID_CORNERS.has(val as CornerStyle)) {
        next.liquidGlassCornerStyle = val as CornerStyle;
        importedCount++;
      }
    } else if (topSection === 'BorderColor') {
      const m = /^(\w+):\s*(.*)$/.exec(content);
      if (!m) continue;
      const key = m[1];
      const val = unquoteScalar(m[2]);
      if (key === 'ColorBorder') {
        borderEnabled = parseBoolish(val) ?? false;
      } else if (key === 'borderstyles_active' && val) {
        activeBorderHex = val;
      }
    } else if (topSection === 'RuledPrograms') {
      if (content.startsWith('- target:')) {
        flushRule();
        ruleSubSection = '';
        const targetVal = unquoteScalar(content.slice('- target:'.length));
        currentRule = {
          id: `rule-yaml-${yamlRules.length}-${targetVal}`,
          target: targetVal,
          themeBackground: false,
          accentColorControls: false,
          backdropType: 'none',
        };
        importedCount++;
        continue;
      }
      if (!currentRule) continue;

      if (indent <= 4) {
        ruleSubSection = '';
      }
      const m = /^(\w+):\s*(.*)$/.exec(content);
      if (!m) continue;
      const key = m[1];
      const val = unquoteScalar(m[2]);

      if (!val && (key === 'RenderingMod' || key === 'BackgroundEffects' || key === 'BorderColor' || key === 'TitlebarColor' || key === 'TitlebarTextColor')) {
        ruleSubSection = key;
        continue;
      }

      if (ruleSubSection === 'RenderingMod') {
        const b = parseBoolish(val);
        if (key === 'ThemeBackground' && b !== undefined) currentRule.themeBackground = b;
        if (key === 'AccentColorControls' && b !== undefined) currentRule.accentColorControls = b;
      } else if (ruleSubSection === 'BackgroundEffects') {
        if (key === 'type' && val && VALID_BACKDROPS.has(val as BackdropMode)) {
          currentRule.backdropType = val as BackdropMode;
        }
      } else if (!ruleSubSection && key === 'type' && val && VALID_BACKDROPS.has(val as BackdropMode)) {
        currentRule.backdropType = val as BackdropMode;
      }
    }
  }
  flushRule();

  if (borderEnabled && activeBorderHex) {
    next.liquidGlassRimColor = normalizeRimHex(activeBorderHex, 'FFFFFFFF');
    importedCount++;
  }

  if (yamlRules.length > 0) {
    next.ruledPrograms = yamlRules;
  }

  if (upgradeToLiquidGlass) {
    next.backdropType = 'liquid_glass';
    next.liquidGlassAutoTheme = true;
    next.liquidGlassClarity = 'clear';
  }

  return { config: next, importedCount };
}
