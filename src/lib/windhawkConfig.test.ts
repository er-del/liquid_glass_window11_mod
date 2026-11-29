import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_CONFIG,
  normalizeHexArgb,
  normalizeRimHex,
  argbToCssRgba,
  computePreviewOptics,
  generateWindhawkSettingsJson,
  customizeWhCppSource,
  parseAndMergeWindhawkConfig,
} from './windhawkConfig';

test('normalizeHexArgb clamps alpha >= 0x0D to protect DWM blur', () => {
  assert.equal(normalizeHexArgb('00121824'), '0D121824');
  assert.equal(normalizeHexArgb('#05ffffff'), '0DFFFFFF');
  assert.equal(normalizeHexArgb('140E1420'), '140E1420');
  assert.equal(normalizeHexArgb('F2F7FF'), 'FFF2F7FF');
  assert.equal(normalizeHexArgb('invalid', 0x0d, '140E1420'), '140E1420');
});

test('normalizeRimHex handles default/none and 6- or 8-digit hex', () => {
  assert.equal(normalizeRimHex('default'), 'default');
  assert.equal(normalizeRimHex('NONE'), 'default');
  assert.equal(normalizeRimHex('#eef4ff'), 'FFEEF4FF');
  assert.equal(normalizeRimHex('DCECF4FF'), 'DCECF4FF');
});

test('argbToCssRgba formats Windhawk AARRGGBB into CSS rgba', () => {
  assert.equal(argbToCssRgba('FF102030'), 'rgba(16, 32, 48, 1.000)');
  assert.equal(argbToCssRgba('00102030', 0x0d), 'rgba(16, 32, 48, 0.051)');
});

test('computePreviewOptics enables refractive optics for Liquid Glass and clears border when maximized', () => {
  const active = computePreviewOptics(DEFAULT_CONFIG, true, true, false);
  assert.equal(active.isLiveBlur, true);
  assert.equal(active.useRefractionFilter, true);
  assert.ok(active.refractionScalePx > 0);

  const unfocused = computePreviewOptics(DEFAULT_CONFIG, true, false, false);
  assert.equal(unfocused.isLiveBlur, true);
  assert.notEqual(unfocused.borderColor, 'transparent');

  const maximized = computePreviewOptics(DEFAULT_CONFIG, true, true, true);
  assert.equal(maximized.borderColor, 'transparent');
  assert.equal(maximized.borderRadiusPx, 0);
  assert.equal(maximized.useRefractionFilter, false);

  const sysAcrylicUnfocused = computePreviewOptics(
    { ...DEFAULT_CONFIG, backdropType: 'acrylicsystem' },
    true,
    false,
    false
  );
  assert.equal(sysAcrylicUnfocused.isLiveBlur, false);
});

test('generateWindhawkSettingsJson outputs valid Windhawk settings keys including clarity', () => {
  const parsed = JSON.parse(generateWindhawkSettingsJson(DEFAULT_CONFIG));
  assert.equal(parsed['RenderingMod.SysColors'], 1);
  assert.equal(parsed['BackgroundEffects.type'], 'liquid_glass');
  assert.equal(parsed['BackgroundEffects.LiquidGlassAutoTheme'], 1);
  assert.equal(parsed['BackgroundEffects.LiquidGlassClarity'], 'clear');
  assert.equal(parsed['RuledPrograms[0].target'], 'mspaint.exe');
});

test('customizeWhCppSource injects studio defaults cleanly into WindhawkModSettings', () => {
  const sample = `// ==WindhawkModSettings==
/*
- RenderingMod:
    - ThemeBackground: TRUE
    - SysColors: FALSE
    - AccentColorControls: TRUE
- BackgroundEffects:
    - type: liquid_glass
    - AccentBlurBehind: "3A232323"
    - LiquidGlassAutoTheme: TRUE
    - LiquidGlassClarity: crystal
    - LiquidGlassTint: "140E1420"
    - LiquidGlassRimColor: "DCECF4FF"
    - LiquidGlassCornerStyle: round
- FlyoutsEffects: TRUE
*/`;
  const updated = customizeWhCppSource(sample, {
    ...DEFAULT_CONFIG,
    backdropType: 'liquid_glass',
    liquidGlassAutoTheme: false,
    liquidGlassClarity: 'clear',
    liquidGlassTint: '1E0E1420',
    liquidGlassRimColor: 'FFFFFF',
    liquidGlassCornerStyle: 'round_small',
    flyoutsEffects: false,
  });

  assert.match(updated, /SysColors: TRUE/);
  assert.match(updated, /LiquidGlassAutoTheme: FALSE/);
  assert.match(updated, /LiquidGlassClarity: clear/);
  assert.match(updated, /LiquidGlassTint: "1E0E1420"/);
  assert.match(updated, /LiquidGlassRimColor: "FFFFFFFF"/);
  assert.match(updated, /LiquidGlassCornerStyle: round_small/);
  assert.match(updated, /FlyoutsEffects: FALSE/);
});

test('parseAndMergeWindhawkConfig converts Windhawk YAML and JSON into clean Liquid Glass settings', () => {
  const yamlSample = `RenderingMod:
  ThemeBackground: 1
  SysColors: 1
  AccentColorControls: 1
BackgroundEffects:
  type: acrylicblur
  AccentBlurBehind: 3A232323
FlyoutsEffects: 1
RuledPrograms:
  - target: mspaint.exe
    RenderingMod:
      ThemeBackground: 0
      AccentColorControls: 0
    BackgroundEffects:
      type: ''
    type: none
BorderColor:
  ColorBorder: 1
  borderstyles_active: FFFFFFFF`;

  const resYaml = parseAndMergeWindhawkConfig(yamlSample, DEFAULT_CONFIG, true);
  assert.equal(resYaml.config.sysColors, true);
  assert.equal(resYaml.config.backdropType, 'liquid_glass');
  assert.equal(resYaml.config.liquidGlassClarity, 'clear');
  assert.equal(resYaml.config.liquidGlassRimColor, 'FFFFFFFF');
  assert.equal(resYaml.config.ruledPrograms[0].target, 'mspaint.exe');
  assert.equal(resYaml.config.ruledPrograms[0].backdropType, 'none');

  const jsonSample = JSON.stringify({
    'RenderingMod.SysColors': 0,
    'BackgroundEffects.LiquidGlassTint': '780C121C',
    'RuledPrograms[0].target': 'cmd.exe',
    'RuledPrograms[0].BackgroundEffects.type': 'none',
  });
  const resJson = parseAndMergeWindhawkConfig(jsonSample, DEFAULT_CONFIG, true);
  assert.equal(resJson.config.sysColors, false);
  assert.equal(resJson.config.liquidGlassTint, '0E0C121C');
  assert.equal(resJson.config.ruledPrograms[0].target, 'cmd.exe');
});

import { generateRepoFiles } from './repoFiles';
import { createZipBytes } from './zipBuilder';

test('generateRepoFiles produces complete repo docs and zip archive with valid PK header', () => {
  const files = generateRepoFiles(DEFAULT_CONFIG, '// ==WindhawkMod==\n// ==/WindhawkMod==');
  const names = files.map((f) => f.filename);
  assert.deepEqual(names, [
    'README.md',
    'settings.json',
    'explorer-styler-liquid-glass.yaml',
    'CHANGELOG.md',
    'LICENSE',
    'liquid-glass-windows11.wh.cpp',
  ]);
  const readme = files[0].content;
  assert.match(readme, /Superuser_exe/);
  assert.match(readme, /er-del/);
  assert.match(readme, /mspaint\.exe/);
  assert.match(readme, /explorer-styler-liquid-glass\.yaml/);

  const zip = createZipBytes(files.map((f) => ({ name: f.filename, content: f.content })));
  assert.equal(zip[0], 0x50); // 'P'
  assert.equal(zip[1], 0x4b); // 'K'
  assert.equal(zip[2], 0x03);
  assert.equal(zip[3], 0x04);
  assert.ok(zip.length > 2000);
});
