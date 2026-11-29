import { useEffect, useState, useCallback } from 'react';
import { Download } from 'lucide-react';
import {
  DEFAULT_CONFIG,
  ModStudioConfig,
  customizeWhCppSource,
  generateWindhawkSettingsJson,
} from './lib/windhawkConfig';
import { DesktopPreview } from './components/DesktopPreview';
import { ConfigSidebar } from './components/ConfigSidebar';
import { CodeExportView } from './components/CodeExportView';
import { SafetyAuditView } from './components/SafetyAuditView';

type StudioView = 'preview' | 'code' | 'audit';

export default function App() {
  const [view, setView] = useState<StudioView>('preview');
  const [config, setConfig] = useState<ModStudioConfig>(DEFAULT_CONFIG);
  const [darkMode, setDarkMode] = useState(true);
  const [baseCpp, setBaseCpp] = useState<string | null>(null);
  const [loadingCpp, setLoadingCpp] = useState(true);
  const [cppError, setCppError] = useState<string | null>(null);
  const [copiedJson, setCopiedJson] = useState(false);

  const loadModSource = useCallback(async () => {
    setLoadingCpp(true);
    setCppError(null);
    try {
      const res = await fetch('/translucent-windows-liquid-glass.wh.cpp');
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      const text = await res.text();
      setBaseCpp(text);
    } catch (err) {
      setCppError(err instanceof Error ? err.message : 'Failed to load mod file');
    } finally {
      setLoadingCpp(false);
    }
  }, []);

  useEffect(() => {
    loadModSource();
  }, [loadModSource]);

  const handleDownloadCpp = () => {
    const content = baseCpp ? customizeWhCppSource(baseCpp, config) : '';
    if (!content) {
      setView('code');
      return;
    }
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'liquid-glass-windows11.wh.cpp';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handleCopyJson = async () => {
    try {
      await navigator.clipboard.writeText(generateWindhawkSettingsJson(config));
      setCopiedJson(true);
      setTimeout(() => setCopiedJson(false), 2000);
    } catch {
      // Clipboard API fallback ignored
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F7FA] text-slate-900">
      {/* 3-Zone Top Bar Contract */}
      <header className="bg-white border-b border-slate-200 px-6 py-3.5">
        <div className="max-w-[1440px] mx-auto flex items-center justify-between gap-8">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              setView('preview');
            }}
            className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            Translucent Windows
          </a>

          <nav aria-label="Primary navigation" className="flex items-center gap-6 text-sm font-medium">
            {[
              { id: 'preview' as const, label: 'Live Preview' },
              { id: 'code' as const, label: 'Mod Code' },
              { id: 'audit' as const, label: 'Safety Audit' },
            ].map((item) => {
              const active = view === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setView(item.id)}
                  className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'border-slate-900 text-slate-900'
                      : 'border-transparent text-slate-500 hover:text-slate-900'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="shrink-0">
            <button
              type="button"
              onClick={handleDownloadCpp}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download .wh.cpp</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-[1440px] w-full mx-auto px-6 py-6">
        {view === 'preview' && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-baseline justify-between gap-4">
              <div>
                <h1 className="font-display text-2xl font-semibold tracking-tight text-slate-900 text-balance">
                  Apple macOS Liquid Glass for Windhawk Translucent Windows
                </h1>
                <p className="text-sm text-slate-600 mt-1">
                  Customized v1.8.3 mod with adaptive crystal translucency, DWMWA_BORDER_COLOR specular rims, and Direct2D top-lit controls.
                </p>
              </div>
              <div className="text-xs text-slate-500 tabular-nums">
                Base mod: Undisputed00x v1.8.2 · Target: Windows 11 22H2+
              </div>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-[1fr_380px] gap-6 items-start">
              <div className="xl:sticky xl:top-6">
                <DesktopPreview
                  config={config}
                  darkMode={darkMode}
                  onToggleDarkMode={() => setDarkMode((prev) => !prev)}
                />
              </div>
              <ConfigSidebar
                config={config}
                onChange={setConfig}
                onCopyJson={handleCopyJson}
                copiedJson={copiedJson}
              />
            </div>
          </div>
        )}

        {view === 'code' && (
          <CodeExportView
            config={config}
            onApplyConfig={setConfig}
            baseCpp={baseCpp}
            loadingCpp={loadingCpp}
            cppError={cppError}
            onRetryLoad={loadModSource}
            onDownloadCpp={handleDownloadCpp}
          />
        )}

        {view === 'audit' && <SafetyAuditView onDownloadCpp={handleDownloadCpp} />}
      </main>
    </div>
  );
}
