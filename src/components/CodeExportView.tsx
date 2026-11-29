import React, { useState, useMemo } from 'react';
import { Copy, Check, Download, Search, Upload, FolderArchive } from 'lucide-react';
import {
  ModStudioConfig,
  customizeWhCppSource,
  generateWindhawkSettingsJson,
  parseAndMergeWindhawkConfig,
} from '../lib/windhawkConfig';
import { generateRepoFiles } from '../lib/repoFiles';
import { createZipBytes } from '../lib/zipBuilder';

interface CodeExportViewProps {
  config: ModStudioConfig;
  onApplyConfig: (next: ModStudioConfig) => void;
  baseCpp: string | null;
  loadingCpp: boolean;
  cppError: string | null;
  onRetryLoad: () => void;
  onDownloadCpp: () => void;
}

const LIQUID_GLASS_PATCH_HIGHLIGHT = `// Added in Translucent Windows v1.8.3-liquidglass
// 1. Safe DWM Border & Corner Guards (prevents maximized window edge bleed)
static VOID ApplyLiquidGlassBorderAndCorners(HWND hWnd, BOOL isActive)
{
    if (!hWnd || !IsWindow(hWnd))
        return;

    auto setAttr = DwmSetWindowAttribute_orig ? DwmSetWindowAttribute_orig : DwmSetWindowAttribute;
    BOOL isZoomed = IsZoomed(hWnd);

    if (!isZoomed && g_settings.LiquidGlassCornerPref != DWMWCP_DEFAULT)
    {
        UINT cornerPref = g_settings.LiquidGlassCornerPref;
        setAttr(hWnd, DWMWA_WINDOW_CORNER_PREFERENCE, &cornerPref, sizeof(cornerPref));
    }

    if (isZoomed)
    {
        COLORREF noBorder = DWMWA_COLOR_NONE;
        setAttr(hWnd, DWMWA_BORDER_COLOR, &noBorder, sizeof(noBorder));
    }
    else if (g_settings.LiquidGlassAutoTheme || g_settings.HasLiquidGlassRim)
    {
        COLORREF rimColor = ComputeLiquidGlassRimColor(isActive);
        setAttr(hWnd, DWMWA_BORDER_COLOR, &rimColor, sizeof(rimColor));
    }
}

// 2. Crystal Composition Layer (Modern Acrylic Recipe + Safe Alpha >= 0x0D)
VOID EnableLiquidGlass(HWND hWnd)
{
    if (!hWnd || !IsWindow(hWnd))
        return;

    BOOL isActive = (GetForegroundWindow() == hWnd);
    if (!(IsWindowClass(hWnd, L"CASCADIA_HOSTING_WINDOW_CLASS") || IsWindowClass(hWnd, L"ApplicationFrameWindow")))
    {
        ACCENT_POLICY accentPolicy = {};
        WINCOMPATTRDATA winCompositionAttrib = {};
        DWM_BLURBEHIND dwmBlurBehindData = {};
        dwmBlurBehindData.fEnable = TRUE;
        dwmBlurBehindData.dwFlags = DWM_BB_ENABLE | DWM_BB_BLURREGION | DWM_BB_TRANSITIONONMAXIMIZED;
        HRGN hRgn = CreateRectRgn(0, 0, -1, -1);
        dwmBlurBehindData.hRgnBlur = hRgn;
        dwmBlurBehindData.fTransitionOnMaximized = TRUE;
        DwmEnableBlurBehindWindow(hWnd, &dwmBlurBehindData);
        if (hRgn)
            DeleteObject(hRgn);

        accentPolicy.AccentState = ACCENT_STATE_ENABLE_ACRYLICBLURBEHIND;
        accentPolicy.AccentFlags = ACCENT_FLAG_ENABLE_MODERN_ACRYLIC_RECIPE;
        if (!IsZoomed(hWnd))
            accentPolicy.AccentFlags |= ACCENT_FLAG_ENABLE_BORDER;
        accentPolicy.GradientColor = static_cast<INT>(ComputeLiquidGlassTint(isActive));

        winCompositionAttrib.Attrib = WCA_ACCENT_POLICY;
        winCompositionAttrib.pvData = &accentPolicy;
        winCompositionAttrib.cbData = sizeof(accentPolicy);
        if (SetWindowCompositionAttribute)
            SetWindowCompositionAttribute(hWnd, &winCompositionAttrib);
    }

    ApplyLiquidGlassBorderAndCorners(hWnd, isActive);
}`;

export const CodeExportView: React.FC<CodeExportViewProps> = ({
  config,
  onApplyConfig,
  baseCpp,
  loadingCpp,
  cppError,
  onRetryLoad,
  onDownloadCpp,
}) => {
  const [subTab, setSubTab] = useState<'patch' | 'full' | 'json' | 'repo'>('patch');
  const [selectedRepoFile, setSelectedRepoFile] = useState<string>('README.md');
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedKey, setCopiedKey] = useState<'full' | 'json' | 'patch' | 'repo' | null>(null);
  const [showImporter, setShowImporter] = useState(false);
  const [importText, setImportText] = useState('');
  const [importNote, setImportNote] = useState<string | null>(null);

  const customizedCpp = useMemo(() => {
    if (!baseCpp) return '';
    return customizeWhCppSource(baseCpp, config);
  }, [baseCpp, config]);

  const settingsJson = useMemo(() => generateWindhawkSettingsJson(config), [config]);
  const repoFiles = useMemo(() => generateRepoFiles(config, baseCpp), [config, baseCpp]);
  const activeRepoFile = useMemo(
    () => repoFiles.find((f) => f.filename === selectedRepoFile) ?? repoFiles[0],
    [repoFiles, selectedRepoFile]
  );

  const filteredLines = useMemo(() => {
    if (!customizedCpp) return [];
    const lines = customizedCpp.split('\n');
    if (!searchQuery.trim()) {
      return lines.slice(0, 320).map((text, idx) => ({ num: idx + 1, text }));
    }
    const q = searchQuery.toLowerCase();
    return lines
      .map((text, idx) => ({ num: idx + 1, text }))
      .filter((entry) => entry.text.toLowerCase().includes(q))
      .slice(0, 220);
  }, [customizedCpp, searchQuery]);

  const copyText = async (text: string, key: 'full' | 'json' | 'patch' | 'repo') => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 2000);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  };

  const downloadFile = (filename: string, content: string, mime = 'text/plain;charset=utf-8') => {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handleDownloadJson = () => {
    downloadFile('settings.json', settingsJson, 'application/json;charset=utf-8');
  };

  const handleDownloadRepoZip = () => {
    const zipBytes = createZipBytes(
      repoFiles.map((f) => ({ name: f.filename, content: f.content }))
    );
    const copy = new Uint8Array(zipBytes.byteLength);
    copy.set(zipBytes);
    const blob = new Blob([copy.buffer], { type: 'application/zip' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'liquid-glass-windows11-repo.zip';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handleImportMerge = () => {
    const { config: merged, importedCount } = parseAndMergeWindhawkConfig(importText, config, true);
    if (importedCount === 0) {
      setImportNote('No matching Windhawk settings keys found. Paste your Windhawk YAML or JSON settings.');
      return;
    }
    onApplyConfig(merged);
    setImportNote(`Merged ${importedCount} settings fields and upgraded backdrop to clear Liquid Glass.`);
    setShowImporter(false);
  };

  return (
    <section aria-label="Windhawk Mod Code and Settings Export" className="space-y-4">
      <div className="bg-white border border-slate-200 rounded-2xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-slate-200">
          <div>
            <h1 className="text-xl font-semibold text-slate-900">
              Translucent Windows v1.8.3-liquidglass Source &amp; Settings
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              Built directly on Undisputed00x&apos;s v1.8.2 codebase with your active studio defaults injected into the Windhawk settings header.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={!customizedCpp}
              onClick={() => copyText(customizedCpp, 'full')}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium rounded-lg border border-slate-300 bg-white text-slate-800 hover:bg-slate-50 disabled:opacity-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {copiedKey === 'full' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedKey === 'full' ? 'Copied Full .wh.cpp' : 'Copy Full .wh.cpp'}</span>
            </button>

            <button
              type="button"
              onClick={onDownloadCpp}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium rounded-lg bg-slate-900 text-white hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download .wh.cpp</span>
            </button>
          </div>
        </div>

        {/* Sub-tabs */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-4 pb-4">
          <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg">
            {[
              { id: 'patch' as const, label: 'Liquid Glass C++ Architecture' },
              { id: 'full' as const, label: 'Full Mod Source (.wh.cpp)' },
              { id: 'json' as const, label: 'Windhawk Settings JSON' },
              { id: 'repo' as const, label: 'GitHub Repo Kit' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSubTab(tab.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  subTab === tab.id
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {subTab === 'full' && (
            <div className="relative w-full sm:w-72">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                aria-label="Search C++ source"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search symbol (e.g. EnableLiquidGlass)"
                className="w-full pl-8 pr-3 py-1.5 text-xs font-mono border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          )}
        </div>

        {/* Code Viewport */}
        {subTab === 'patch' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs text-slate-600">
              <span>Key C++ routines added for zero-disturbance Windows 11 Liquid Glass</span>
              <button
                type="button"
                onClick={() => copyText(LIQUID_GLASS_PATCH_HIGHLIGHT, 'patch')}
                className="inline-flex items-center gap-1.5 text-blue-600 hover:underline cursor-pointer"
              >
                {copiedKey === 'patch' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedKey === 'patch' ? 'Copied Snippet' : 'Copy Snippet'}</span>
              </button>
            </div>
            <pre className="bg-slate-950 text-slate-100 rounded-xl p-4 text-xs font-mono overflow-x-auto leading-relaxed max-h-[520px]">
              <code>{LIQUID_GLASS_PATCH_HIGHLIGHT}</code>
            </pre>
          </div>
        )}

        {subTab === 'full' && (
          <div>
            {loadingCpp && (
              <div className="h-64 rounded-xl bg-slate-100 animate-pulse flex items-center justify-center text-xs text-slate-500">
                Loading full 6,977-line Windhawk mod source...
              </div>
            )}
            {cppError && (
              <div className="p-6 rounded-xl border border-red-200 bg-red-50 text-xs text-red-800 flex items-center justify-between">
                <span>Could not load mod source: {cppError}</span>
                <button
                  type="button"
                  onClick={onRetryLoad}
                  className="px-3 py-1.5 bg-red-700 text-white rounded-md cursor-pointer"
                >
                  Retry
                </button>
              </div>
            )}
            {!loadingCpp && !cppError && customizedCpp && (
              <div className="space-y-2">
                <div className="text-xs text-slate-500 tabular-nums">
                  {searchQuery.trim()
                    ? `Showing ${filteredLines.length} matching lines for "${searchQuery}"`
                    : `Showing first 320 of ${customizedCpp.split('\n').length} total lines (use search above or Copy/Download for complete file)`}
                </div>
                <div className="bg-slate-950 text-slate-100 rounded-xl p-4 text-xs font-mono overflow-auto max-h-[520px] leading-relaxed">
                  {filteredLines.map((line) => (
                    <div key={line.num} className="flex gap-4">
                      <span className="w-10 text-right text-slate-500 select-none shrink-0">
                        {line.num}
                      </span>
                      <span className="whitespace-pre">{line.text}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {subTab === 'json' && (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600">
              <span>Paste directly into Windhawk &rarr; Translucent Windows &rarr; Advanced &rarr; Mod settings</span>
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setShowImporter((prev) => !prev);
                    setImportNote(null);
                  }}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>{showImporter ? 'Close Importer' : 'Import Existing YAML / JSON'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleDownloadJson}
                  className="inline-flex items-center gap-1.5 text-slate-700 hover:text-slate-900 font-medium cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download settings.json</span>
                </button>
                <button
                  type="button"
                  onClick={() => copyText(settingsJson, 'json')}
                  className="inline-flex items-center gap-1.5 text-blue-600 hover:underline cursor-pointer"
                >
                  {copiedKey === 'json' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedKey === 'json' ? 'Copied JSON' : 'Copy JSON'}</span>
                </button>
              </div>
            </div>

            {importNote && (
              <div className="px-3 py-2 rounded-lg bg-slate-100 text-xs text-slate-700 border border-slate-200">
                {importNote}
              </div>
            )}

            {showImporter && (
              <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50 space-y-2.5">
                <label htmlFor="windhawk-import-textarea" className="block text-xs font-medium text-slate-800">
                  Paste your current Windhawk Settings (YAML or JSON) to preserve exclusions, SysColors, and border preferences:
                </label>
                <textarea
                  id="windhawk-import-textarea"
                  rows={6}
                  value={importText}
                  onChange={(e) => setImportText(e.target.value)}
                  placeholder="RenderingMod:&#10;  ThemeBackground: 1&#10;  SysColors: 1&#10;..."
                  className="w-full p-2.5 text-xs font-mono bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={handleImportMerge}
                    className="px-3 py-1.5 text-xs font-medium rounded-lg bg-slate-900 text-white hover:bg-slate-800 cursor-pointer"
                  >
                    Convert to Liquid Glass JSON
                  </button>
                </div>
              </div>
            )}

            <pre className="bg-slate-950 text-slate-100 rounded-xl p-4 text-xs font-mono overflow-x-auto leading-relaxed">
              <code>{settingsJson}</code>
            </pre>
          </div>
        )}

        {subTab === 'repo' && activeRepoFile && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-50 border border-slate-200 rounded-xl p-4">
              <div>
                <h2 className="text-sm font-semibold text-slate-900">
                  Complete GitHub Repository Kit (er-del/liquid_glass_window11_mod)
                </h2>
                <p className="text-xs text-slate-600 mt-0.5">
                  Includes README.md, settings.json, CHANGELOG.md, LICENSE, and liquid-glass-windows11.wh.cpp ready to push.
                </p>
              </div>
              <button
                type="button"
                onClick={handleDownloadRepoZip}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium rounded-lg bg-slate-900 text-white hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <FolderArchive className="w-3.5 h-3.5" />
                <span>Download Repo Bundle (.zip)</span>
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-[240px_1fr] gap-4 items-start">
              <div className="space-y-1.5">
                {repoFiles.map((file) => {
                  const active = activeRepoFile.filename === file.filename;
                  return (
                    <button
                      key={file.filename}
                      type="button"
                      onClick={() => setSelectedRepoFile(file.filename)}
                      className={`w-full text-left px-3 py-2 rounded-lg border text-xs transition-colors cursor-pointer ${
                        active
                          ? 'border-blue-600 bg-blue-50 text-blue-900'
                          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <div className="font-mono font-semibold truncate">{file.label}</div>
                      <div className="text-[11px] opacity-80 mt-0.5 line-clamp-2">{file.description}</div>
                    </button>
                  );
                })}
              </div>

              <div className="space-y-2 min-w-0">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
                  <span className="font-mono font-medium text-slate-800">{activeRepoFile.filename}</span>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => downloadFile(activeRepoFile.filename, activeRepoFile.content)}
                      className="inline-flex items-center gap-1.5 text-slate-700 hover:text-slate-900 font-medium cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download {activeRepoFile.filename}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => copyText(activeRepoFile.content, 'repo')}
                      className="inline-flex items-center gap-1.5 text-blue-600 hover:underline cursor-pointer"
                    >
                      {copiedKey === 'repo' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedKey === 'repo' ? 'Copied File' : 'Copy File'}</span>
                    </button>
                  </div>
                </div>
                <pre className="bg-slate-950 text-slate-100 rounded-xl p-4 text-xs font-mono overflow-auto max-h-[480px] leading-relaxed">
                  <code>
                    {activeRepoFile.filename.endsWith('.wh.cpp')
                      ? `${activeRepoFile.content.split('\n').slice(0, 140).join('\n')}\n\n// ... (${activeRepoFile.content.split('\n').length} total lines — use Download above or .zip bundle)`
                      : activeRepoFile.content}
                  </code>
                </pre>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
