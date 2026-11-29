import React from 'react';
import { Download } from 'lucide-react';

interface SafetyAuditViewProps {
  onDownloadCpp: () => void;
}

const SAFEGUARDS = [
  {
    title: '01. Zero Overlay HWNDs (No Ghost Windows or Input Interference)',
    detail:
      'All Liquid Glass refraction, rounded corners, and specular rim highlights execute natively through DWM (SetWindowCompositionAttribute + DwmSetWindowAttribute). No auxiliary overlay windows are spawned, preventing Alt-Tab clutter, focus stealing, or hit-test bugs.',
  },
  {
    title: '02. Maximized Window Bleed Suppression',
    detail:
      'HookedDefWindowProcW listens to WM_SIZE (SIZE_MAXIMIZED / SIZE_RESTORED) and WM_NCACTIVATE. Whenever a window is maximized or snapped, DWMWA_BORDER_COLOR switches cleanly to DWMWA_COLOR_NONE and ACCENT_FLAG_ENABLE_BORDER is omitted so edges never bleed across monitors.',
  },
  {
    title: '03. Windows 11 DWM Black-Screen Alpha Guard (>= 0x0D)',
    detail:
      'On Windows 11 22H2–24H2+, passing an alpha byte below 0x04 to ACCENT_STATE_ENABLE_ACRYLICBLURBEHIND can cause DWM to collapse the backdrop to opaque black. ComputeLiquidGlassTint clamps custom alpha to >= 0x0D while preserving crystal-clear transparency.',
  },
  {
    title: '04. Protected System & Terminal Hosts',
    detail:
      'Windows Terminal (CASCADIA_HOSTING_WINDOW_CLASS) and UWP ApplicationFrameWindow retain their native composition hosts for SetWindowCompositionAttribute, matching Undisputed00x’s tested exclusion guards.',
  },
  {
    title: '05. Standalone Hook Integrity (Works With ThemeBackground Off)',
    detail:
      'ApplyHooks now ensures DefWindowProcW is hooked when Liquid Glass is active even if Windows theme custom rendering (FillBg) is disabled, so focus dimming and maximize border clearing always function.',
  },
  {
    title: '06. Clean Unload Restoration',
    detail:
      'Disabling or unloading the mod invokes RestoreWindowCustomizations, resetting DWMWA_BORDER_COLOR to DWMWA_COLOR_DEFAULT, DWMWA_WINDOW_CORNER_PREFERENCE to DWMWCP_DEFAULT, and WCA_ACCENT_POLICY to ACCENT_STATE_DISABLED.',
  },
];

const INSTALL_STEPS = [
  'Verify Windows 11 Settings -> Personalization -> Colors -> Transparency effects is On, and Power & battery -> Energy saver is Off.',
  'Download liquid-glass-windows11.wh.cpp (or the complete GitHub Repo Bundle .zip inside Mod Code -> GitHub Repo Kit).',
  'Open Windhawk -> Create a new mod (or Edit mod source), paste the .wh.cpp contents, click Compile mod, then paste settings.json under Advanced -> Mod settings.',
  'For File Explorer tabs, command bar, address bar & search capsules on Win11 22H2–24H2: install Windows 11 File Explorer Styler, set its Translucent background to Windows default, and paste explorer-styler-liquid-glass.yaml (Textual mode).',
];

export const SafetyAuditView: React.FC<SafetyAuditViewProps> = ({ onDownloadCpp }) => {
  return (
    <section aria-label="Windows 11 Safety Audit and Installation" className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-2xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-slate-200">
          <div>
            <h1 className="text-xl font-semibold text-slate-900">
              Windows 11 DWM Safety Audit &amp; Installation
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              Engineering verification for running Liquid Glass Windows 11 v1.8.3-liquidglass (Superuser_exe / er-del) safely on Windows 11.
            </p>
          </div>
          <button
            type="button"
            onClick={onDownloadCpp}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium rounded-lg bg-slate-900 text-white hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download .wh.cpp</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-6">
          {SAFEGUARDS.map((item) => (
            <div key={item.title} className="space-y-1.5">
              <h2 className="text-sm font-semibold text-slate-900">{item.title}</h2>
              <p className="text-sm text-slate-600 leading-relaxed">{item.detail}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl p-6">
        <h2 className="text-base font-semibold text-slate-900 mb-4">
          How to Install in Windhawk on Windows 11
        </h2>
        <ol className="space-y-3">
          {INSTALL_STEPS.map((step, index) => (
            <li key={step} className="flex items-start gap-3 text-sm text-slate-700">
              <span className="w-6 h-6 rounded-md bg-slate-100 text-slate-800 font-mono text-xs font-semibold flex items-center justify-center shrink-0 tabular-nums">
                {index + 1}
              </span>
              <span className="leading-relaxed pt-0.5">{step}</span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
};
