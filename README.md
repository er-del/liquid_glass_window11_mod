# Liquid Glass Windows 11

Native **Apple macOS-style Liquid Glass** and translucent DWM window effects for Windows 11 (`22H2+`), built for [Windhawk](https://windhawk.net/).

Maintained by **[Superuser_exe (@er-del)](https://github.com/er-del)** · Forked from **[Translucent Windows v1.8.2](https://github.com/ramensoftware/windhawk-mods/blob/main/mods/translucent-windows.wh.cpp)** by [Undisputed00x](https://github.com/Undisputed00x).

---

## Why 2 Mods for Full File Explorer Liquid Glass?

On Windows 11 `22H2–24H2`, File Explorer's top **Tabs, Command Bar, Address Bar, and Search Box** are rendered by **WinUI 3 XAML**—not classic Win32 `uxtheme`.
- **`liquid-glass-windows11.wh.cpp`** applies the haze-free crystal DWM glass frame, luminous edge rims (`DWMWA_BORDER_COLOR`), rounded corners, context menus, and classic Win32 apps.
- **`explorer-styler-liquid-glass.yaml`** (for [Windows 11 File Explorer Styler](https://windhawk.net/mods/windows-11-file-explorer-styler)) transforms File Explorer's WinUI 3 bars into glossy rounded capsules with white specular borders so they don't look like dark gray boxes.

---

## Quick Install (3 Steps)

### 1. Check Windows 11 Prerequisites
- **Settings → Personalization → Colors → Transparency effects**: **On**
- **Settings → System → Power & battery → Energy saver**: **Off**

### 2. Install `liquid-glass-windows11.wh.cpp` in Windhawk
1. Open **Windhawk** → **Explore** → **Create a new mod** (or open *Translucent Windows* → **Edit mod source**).
2. Paste [`liquid-glass-windows11.wh.cpp`](./liquid-glass-windows11.wh.cpp) and click **Compile mod**.
3. Open **Advanced → Mod settings**, paste [`settings.json`](./settings.json), and click **Save**.

### 3. Style File Explorer's Top Bars & Pills
1. Install **Windows 11 File Explorer Styler** in Windhawk.
2. Set its **Translucent background effect** to **Windows default** (or choose the built-in **OS26 Liquid Glass** theme).
3. Or switch Explorer Styler to **Settings → Textual mode**, paste [`explorer-styler-liquid-glass.yaml`](./explorer-styler-liquid-glass.yaml), and click **Save settings**.

---

## Active Default Profile (`settings.json`)

| Setting | Value | Purpose |
|:---|:---|:---|
| Background effect | `liquid_glass` | Haze-free DWM crystal composition |
| Optical clarity | `clear` | Luminous silvery-crystal sheen without Win11 fog |
| Auto Light/Dark | `Enabled` | Adapts tint & specular rim to Windows theme |
| Specular rim | `FFFFFFFF` | Crisp `DWMWA_BORDER_COLOR` rim on restored windows |
| Corner curvature | `round` | macOS-style rounded window corners |
| System colors (`SetSysColors`) | `Enabled` | Blends classic UI colors with glass |
| Excluded processes | `mspaint.exe` | Skips theming via Process Rules |

---

## Repository Files

| File | Description |
|:---|:---|
| [`liquid-glass-windows11.wh.cpp`](./liquid-glass-windows11.wh.cpp) | Main Windhawk C++ mod source (`v1.8.4-liquidglass`) |
| [`settings.json`](./settings.json) | Ready-to-paste Windhawk Advanced Mod Settings JSON |
| [`explorer-styler-liquid-glass.yaml`](./explorer-styler-liquid-glass.yaml) | Companion WinUI 3 glass pill rules for Windows 11 File Explorer Styler |
| [`CHANGELOG.md`](./CHANGELOG.md) | Release notes & technical fixes over upstream `v1.8.2` |
| [`LICENSE`](./LICENSE) | MIT license & upstream attribution |

---

## Credits

- **Liquid Glass Fork & Presets**: [Superuser_exe (@er-del)](https://github.com/er-del)
- **Original Translucent Windows Mod**: [Undisputed00x](https://github.com/Undisputed00x)
- **File Explorer XAML Targets Reference**: [m417z](https://github.com/m417z), [WasiXGamer](https://github.com/wasixgamer) (OS26 Liquid Glass), [WinExperiments](https://github.com/WinExperiments), [Maplespe](https://github.com/Maplespe), [ALTaleX531](https://github.com/ALTaleX531)
