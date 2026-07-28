import { useState, useCallback, useEffect, useRef } from 'react';
import { useStore } from '../stores/useStore';
import { parseYouTubeUrl } from '../lib/youtube';
import { ClipboardPaste, Search, Loader2 } from 'lucide-react';

export default function UrlInput() {
  const [url, setUrl] = useState('');
  const [localError, setLocalError] = useState<string | null>(null);
  const processUrl = useStore((s) => s.processUrl);
  const loading = useStore((s) => s.loading);
  const error = useStore((s) => s.error);
  const videoId = useStore((s) => s.videoId);
  const inputRef = useRef<HTMLInputElement>(null);
  const prevLoading = useRef(loading);

  useEffect(() => {
    if (error) setLocalError(error);
  }, [error]);

  useEffect(() => {
    if (prevLoading.current && !loading && videoId) {
      const el = document.getElementById('results');
      if (el) {
        const lenis = (window as unknown as Record<string, unknown>).lenis as { scrollTo: (y: number) => void } | undefined;
        if (lenis) {
          lenis.scrollTo(el.offsetTop - 160);
        } else {
          window.scrollTo({ top: el.offsetTop - 160, behavior: 'smooth' });
        }
      }
    }
    prevLoading.current = loading;
  }, [loading, videoId]);

  const handleSubmit = useCallback((text: string) => {
    if (!text.trim()) {
      setLocalError('Please paste a YouTube URL');
      return;
    }
    setLocalError(null);
    processUrl(text);
  }, [processUrl]);

  const handlePasteClick = useCallback(async () => {
    try {
      const text = await navigator.clipboard.readText();
      setUrl(text);
      setLocalError(null);
      const parsed = parseYouTubeUrl(text);
      if (parsed.isValid && parsed.videoId) {
        processUrl(text);
      } else {
        setLocalError(parsed.error);
      }
    } catch {
      setLocalError('Unable to access clipboard');
    }
  }, [processUrl]);

  const handleButtonClick = useCallback(() => {
    if (url.trim()) {
      handleSubmit(url);
    } else {
      handlePasteClick();
    }
  }, [url, handleSubmit, handlePasteClick]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Enter' && url.trim()) handleSubmit(url);
    },
    [handleSubmit, url]
  );

  const handlePaste = useCallback((e: React.ClipboardEvent) => {
    const text = e.clipboardData.getData('text');
    setUrl(text);
    setLocalError(null);
    const parsed = parseYouTubeUrl(text);
    if (parsed.isValid && parsed.videoId) {
      processUrl(text);
    }
  }, [processUrl]);

  const displayError = localError;

  return (
    <section className="max-w-2xl mx-auto px-4 sm:px-6 -mt-4 relative z-10">
      <div className="relative">
        <div
          className={`flex items-center bg-zinc-900/90 border ${displayError ? 'border-red-400/50' : 'border-zinc-700/60'} rounded-full`}
        >
          <div className="flex-1 relative">
            <input
              ref={inputRef}
              type="url"
              value={url}
              onChange={(e) => {
                setUrl(e.target.value);
                setLocalError(null);
              }}
              onPaste={handlePaste}
              onKeyDown={handleKeyDown}
              placeholder="Paste YouTube URL here..."
              className={`w-full h-14 pl-6 pr-2 bg-transparent border-0 text-white placeholder-zinc-500 text-base transition-all duration-200 focus:outline-none focus:ring-0 ${
                displayError ? 'text-red-400' : ''
              }`}
              aria-label="YouTube URL"
              aria-invalid={!!displayError}
              aria-describedby={displayError ? 'url-error' : undefined}
              autoComplete="off"
              spellCheck={false}
            />
          </div>
          <div className="pr-1.5">
            <button
              onClick={handleButtonClick}
              disabled={loading}
              className="neu-button"
              aria-label={url.trim() ? 'Analyze' : 'Paste from clipboard'}
              title={url.trim() ? 'Analyze' : 'Paste'}
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : url.trim() ? (
                <Search className="w-4 h-4" />
              ) : (
                <ClipboardPaste className="w-4 h-4" />
              )}
              <span>{loading ? 'Analyzing...' : url.trim() ? 'Analyze' : 'Paste'}</span>
            </button>
          </div>
        </div>

        {displayError && (
          <p id="url-error" className="mt-2 text-sm text-red-400 flex items-center gap-1.5" role="alert">
            <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            {displayError}
          </p>
        )}
      </div>

      <div className="flex items-center gap-3 mt-3 text-xs text-zinc-500 justify-center">
        <span>Supports:</span>
        <span className="px-2 py-0.5 bg-zinc-800/50 rounded-md font-mono">youtube.com/watch?v=</span>
        <span className="text-zinc-700">|</span>
        <span className="px-2 py-0.5 bg-zinc-800/50 rounded-md font-mono">youtu.be/</span>
        <span className="text-zinc-700">|</span>
        <span className="px-2 py-0.5 bg-zinc-800/50 rounded-md font-mono">/shorts/</span>
      </div>
    </section>
  );
}
