import {
  ModStudioConfig,
  customizeWhCppSource,
  generateWindhawkSettingsJson,
} from './windhawkConfig';

export interface RepoDocFile {
  filename: string;
  label: string;
  description: string;
  content: string;
}

export function generateExplorerStylerYaml(): string {
  return `# Companion configuration for "Windows 11 File Explorer Styler" (by m417z)
# Required on Windows 11 22H2/23H2/24H2 so File Explorer's WinUI 3 tabs, address bar,
# search box, and command bar become rounded specular Liquid Glass pills instead of dark boxes.
#
# Usage:
# 1. Install "Windows 11 File Explorer Styler" in Windhawk alongside "Liquid Glass Windows 11".
# 2. Set "Translucent background effect" in File Explorer Styler to "Windows default" (let Liquid Glass Windows 11 handle DWM).
# 3. Switch Settings to Textual Mode, paste this YAML, and click Save settings.

controlStyles:
  - target: CommandBar#FileExplorerCommandBar
    styles:
      - Background=Transparent
      - HorizontalAlignment=1
  - target: CommandBar#FileExplorerSecondaryCommandBar
    styles:
      - Background=Transparent
      - MinHeight=0
  - target: FileExplorerExtensions.CommandBarControl_Wave1 > Grid, Grid#CommandBarControlRootGrid
    styles:
      - Background=Transparent
  - target: Grid#NavigationBarControlGrid
    styles:
      - Background=Transparent
  - target: Grid#TabContainerGrid > Border#LeftBottomBorderLine
    styles:
      - Visibility=Collapsed
  - target: Grid#TabContainerGrid > Border#RightBottomBorderLine
    styles:
      - Visibility=Collapsed
  - target: TabViewItem
    styles:
      - Margin=0,0,8,0
  - target: TabViewItem > Grid#LayoutRoot
    styles:
      - CornerRadius=12
      - Margin=2,4,0,4
      - Height=27
      - BorderThickness=1
      - BorderBrush:=<LinearGradientBrush StartPoint="0,0" EndPoint="1,1"><GradientStop Color="#80ffffff" Offset="0.0" /><GradientStop Color="{ThemeResource SurfaceStrokeColorDefault}" Offset="0.55" /><GradientStop Color="#80ffffff" Offset="1" /></LinearGradientBrush>
  - target: TabViewItem > Grid#LayoutRoot > Grid#TabContainer
    styles:
      - Background=Transparent
      - BorderThickness=0
  - target: TabViewItem > Grid#LayoutRoot@CommonStates
    styles:
      - Background@Selected:=<WindhawkBlur BlurAmount="15" TintColor="#25ffffff" />
      - Background@PointerOverSelected:=<WindhawkBlur BlurAmount="15" TintColor="#35ffffff" />
      - Background@Normal:=<WindhawkBlur BlurAmount="15" TintColor="#15ffffff" />
  - target: Grid#PART_LayoutRoot
    styles:
      - Background:=<WindhawkBlur BlurAmount="15" TintColor="#25ffffff" />
      - CornerRadius=14
      - BorderThickness=1
      - Margin=2
      - BorderBrush:=<LinearGradientBrush StartPoint="0,0" EndPoint="1,1"><GradientStop Color="#80ffffff" Offset="0.0" /><GradientStop Color="{ThemeResource SurfaceStrokeColorDefault}" Offset="0.55" /><GradientStop Color="#80ffffff" Offset="1" /></LinearGradientBrush>
  - target: AutoSuggestBox#FileExplorerSearchBox > Grid#LayoutRoot > TextBox > Grid@CommonStates > Border#BorderElement
    styles:
      - Background:=<WindhawkBlur BlurAmount="15" TintColor="#25ffffff" />
      - CornerRadius=14
      - BorderThickness=1
      - BorderBrush:=<LinearGradientBrush StartPoint="0,0" EndPoint="1,1"><GradientStop Color="#80ffffff" Offset="0.0" /><GradientStop Color="{ThemeResource SurfaceStrokeColorDefault}" Offset="0.55" /><GradientStop Color="#80ffffff" Offset="1" /></LinearGradientBrush>
  - target: Microsoft.UI.Xaml.Controls.AppBarButton
    styles:
      - Background:=<WindhawkBlur BlurAmount="15" TintColor="#25ffffff" />
      - CornerRadius=12
      - BorderThickness=1
      - Margin=3,0,3,1
      - BorderBrush:=<LinearGradientBrush StartPoint="0,0" EndPoint="1,1"><GradientStop Color="#80ffffff" Offset="0.0" /><GradientStop Color="{ThemeResource SurfaceStrokeColorDefault}" Offset="0.55" /><GradientStop Color="#80ffffff" Offset="1" /></LinearGradientBrush>
  - target: Microsoft.UI.Xaml.Controls.AppBarToggleButton
    styles:
      - Background:=<WindhawkBlur BlurAmount="15" TintColor="#25ffffff" />
      - CornerRadius=12
      - BorderThickness=1
      - Margin=3,0,3,1
      - BorderBrush:=<LinearGradientBrush StartPoint="0,0" EndPoint="1,1"><GradientStop Color="#80ffffff" Offset="0.0" /><GradientStop Color="{ThemeResource SurfaceStrokeColorDefault}" Offset="0.55" /><GradientStop Color="#80ffffff" Offset="1" /></LinearGradientBrush>
  - target: Grid#DetailsViewControlRootGrid
    styles:
      - Margin=12,8,12,8
      - Background:=<WindhawkBlur BlurAmount="20" TintColor="#1Affffff" TintOpacity="0.25"/>
      - CornerRadius=14
`;
}

export function generateRepoReadmeMd(config: ModStudioConfig): string {
  const excludedTargets =
    config.ruledPrograms.length > 0
      ? config.ruledPrograms.map((r) => `\`${r.target}\``).join(', ')
      : '`mspaint.exe`';

  return `# Liquid Glass Windows 11

Native **Apple macOS-style Liquid Glass** and translucent DWM window effects for Windows 11 (\`22H2+\`), built for [Windhawk](https://windhawk.net/).

Maintained by **[Superuser_exe (@er-del)](https://github.com/er-del)** · Forked from **[Translucent Windows v1.8.2](https://github.com/ramensoftware/windhawk-mods/blob/main/mods/translucent-windows.wh.cpp)** by [Undisputed00x](https://github.com/Undisputed00x).

---

## Why 2 Mods for Full File Explorer Liquid Glass?

On Windows 11 \`22H2–24H2\`, File Explorer's top **Tabs, Command Bar, Address Bar, and Search Box** are rendered by **WinUI 3 XAML**—not classic Win32 \`uxtheme\`.
- **\`liquid-glass-windows11.wh.cpp\`** applies the haze-free crystal DWM glass frame, luminous edge rims (\`DWMWA_BORDER_COLOR\`), rounded corners, context menus, and classic Win32 apps.
- **\`explorer-styler-liquid-glass.yaml\`** (for [Windows 11 File Explorer Styler](https://windhawk.net/mods/windows-11-file-explorer-styler)) transforms File Explorer's WinUI 3 bars into glossy rounded capsules with white specular borders so they don't look like dark gray boxes.

---

## Quick Install (3 Steps)

### 1. Check Windows 11 Prerequisites
- **Settings → Personalization → Colors → Transparency effects**: **On**
- **Settings → System → Power & battery → Energy saver**: **Off**

### 2. Install \`liquid-glass-windows11.wh.cpp\` in Windhawk
1. Open **Windhawk** → **Explore** → **Create a new mod** (or open *Translucent Windows* → **Edit mod source**).
2. Paste [\`liquid-glass-windows11.wh.cpp\`](./liquid-glass-windows11.wh.cpp) and click **Compile mod**.
3. Open **Advanced → Mod settings**, paste [\`settings.json\`](./settings.json), and click **Save**.

### 3. Style File Explorer's Top Bars & Pills
1. Install **Windows 11 File Explorer Styler** in Windhawk.
2. Set its **Translucent background effect** to **Windows default** (or choose the built-in **OS26 Liquid Glass** theme).
3. Or switch Explorer Styler to **Settings → Textual mode**, paste [\`explorer-styler-liquid-glass.yaml\`](./explorer-styler-liquid-glass.yaml), and click **Save settings**.

---

## Active Default Profile (\`settings.json\`)

| Setting | Value | Purpose |
|:---|:---|:---|
| Background effect | \`${config.backdropType}\` | Haze-free DWM crystal composition |
| Optical clarity | \`${config.liquidGlassClarity}\` | Luminous silvery-crystal sheen without Win11 fog |
| Auto Light/Dark | \`${config.liquidGlassAutoTheme ? 'Enabled' : 'Disabled'}\` | Adapts tint & specular rim to Windows theme |
| Specular rim | \`${config.liquidGlassRimColor}\` | Crisp \`DWMWA_BORDER_COLOR\` rim on restored windows |
| Corner curvature | \`${config.liquidGlassCornerStyle}\` | macOS-style rounded window corners |
| System colors (\`SetSysColors\`) | \`${config.sysColors ? 'Enabled' : 'Disabled'}\` | Blends classic UI colors with glass |
| Excluded processes | ${excludedTargets} | Skips theming via Process Rules |

---

## Repository Files

| File | Description |
|:---|:---|
| [\`liquid-glass-windows11.wh.cpp\`](./liquid-glass-windows11.wh.cpp) | Main Windhawk C++ mod source (\`v1.8.4-liquidglass\`) |
| [\`settings.json\`](./settings.json) | Ready-to-paste Windhawk Advanced Mod Settings JSON |
| [\`explorer-styler-liquid-glass.yaml\`](./explorer-styler-liquid-glass.yaml) | Companion WinUI 3 glass pill rules for Windows 11 File Explorer Styler |
| [\`CHANGELOG.md\`](./CHANGELOG.md) | Release notes & technical fixes over upstream \`v1.8.2\` |
| [\`LICENSE\`](./LICENSE) | MIT license & upstream attribution |

---

## Credits

- **Liquid Glass Fork & Presets**: [Superuser_exe (@er-del)](https://github.com/er-del)
- **Original Translucent Windows Mod**: [Undisputed00x](https://github.com/Undisputed00x)
- **File Explorer XAML Targets Reference**: [m417z](https://github.com/m417z), [WasiXGamer](https://github.com/wasixgamer) (OS26 Liquid Glass), [WinExperiments](https://github.com/WinExperiments), [Maplespe](https://github.com/Maplespe), [ALTaleX531](https://github.com/ALTaleX531)
`;
}

export function generateRepoChangelogMd(): string {
  return `# Changelog

## v1.8.4-liquidglass — Crystal Clarity & Explorer Capsule Pairing (\`@er-del\`)

### Improved
- **Removed Murky Win11 Luminosity Haze**: Disabled \`ACCENT_FLAG_ENABLE_MODERN_ACRYLIC_RECIPE\` in \`clear\` and \`crystal\` clarity modes so Windows 11 stops rendering a cloudy dark gray fog over wallpapers.
- **Luminous Silvery-Crystal Dark Tint**: Updated dark-mode \`clear\` (\`0x10FFF8F2\`) and \`crystal\` (\`0x1AFFF4E8\`) composition tints so behind-window colors look bright and glossy like optical glass instead of dark ink.
- **Added \`explorer-styler-liquid-glass.yaml\`**: Companion XAML capsule styles for *Windows 11 File Explorer Styler* to turn WinUI 3 tabs, address bar, search box, and command buttons into specular Liquid Glass pills.

## v1.8.3-liquidglass — Initial Liquid Glass Edition
- Added \`liquid_glass\` backdrop mode, \`LiquidGlassClarity\` (\`clear\` / \`crystal\` / \`frosted\`), adaptive Light/Dark \`DWMWA_BORDER_COLOR\` specular rims, \`DWMWA_WINDOW_CORNER_PREFERENCE\` curvature, Direct2D pill controls, maximized bleed suppression, \`>= 0x0D\` alpha clamp, and clean unload restoration.

## v1.8.2 — Upstream Base (\`@Undisputed00x\`)
- Original Windhawk Translucent Windows release providing Direct2D theme customization, \`AccentBlurBehind\`, \`Acrylic\`, \`Mica\`, \`MicaAlt\`, flyout hooks, and \`RuledPrograms\`.
`;
}

export function generateRepoLicenseTxt(): string {
  return `MIT License

Copyright (c) 2026 Superuser_exe (https://github.com/er-del)
Based on Translucent Windows by Undisputed00x (https://github.com/Undisputed00x)

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
`;
}

export function generateRepoFiles(config: ModStudioConfig, baseCpp: string | null): RepoDocFile[] {
  const settingsJson = generateWindhawkSettingsJson(config);
  const files: RepoDocFile[] = [
    {
      filename: 'README.md',
      label: 'README.md',
      description: 'Updated install guide including File Explorer Styler pairing',
      content: generateRepoReadmeMd(config),
    },
    {
      filename: 'settings.json',
      label: 'settings.json',
      description: 'Ready-to-paste Windhawk Advanced Mod Settings preset',
      content: settingsJson,
    },
    {
      filename: 'explorer-styler-liquid-glass.yaml',
      label: 'explorer-styler-liquid-glass.yaml',
      description: 'WinUI 3 glossy capsule rules for Windows 11 File Explorer Styler',
      content: generateExplorerStylerYaml(),
    },
    {
      filename: 'CHANGELOG.md',
      label: 'CHANGELOG.md',
      description: 'Release history detailing v1.8.4 clarity & Explorer fixes',
      content: generateRepoChangelogMd(),
    },
    {
      filename: 'LICENSE',
      label: 'LICENSE',
      description: 'MIT open-source license with upstream attribution',
      content: generateRepoLicenseTxt(),
    },
  ];

  if (baseCpp) {
    files.push({
      filename: 'liquid-glass-windows11.wh.cpp',
      label: 'liquid-glass-windows11.wh.cpp',
      description: 'Complete Windhawk C++ mod source (v1.8.4-liquidglass)',
      content: customizeWhCppSource(baseCpp, config),
    });
  }

  return files;
}
