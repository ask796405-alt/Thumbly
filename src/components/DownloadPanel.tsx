import { useState, useCallback } from 'react';
import { useStore } from '../stores/useStore';
import Button from './ui/Button';
import { Download, Image as ImageIcon, Link as LinkIcon, Package } from 'lucide-react';
import { loadImageToCanvas, fetchImageAsBlob } from '../lib/proxy';

type Format = 'jpg' | 'png' | 'webp';

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export default function DownloadPanel() {
  const videoId = useStore((s) => s.videoId);
  const resolutions = useStore((s) => s.resolutions);
  const selectedResolution = useStore((s) => s.selectedResolution);
  const setSelectedResolution = useStore((s) => s.setSelectedResolution);
  const setToast = useStore((s) => s.setToast);

  const [format, setFormat] = useState<Format>('jpg');
  const [downloading, setDownloading] = useState(false);

  const availableResolutions = resolutions.filter((r) => r.available);
  const currentRes = resolutions.find((r) => r.key === selectedResolution) || availableResolutions[0];

  const convertImage = useCallback(
    async (url: string, fmt: Format): Promise<Blob> => {
      if (fmt === 'jpg') {
        return fetchImageAsBlob(url);
      }
      const ctx = await loadImageToCanvas(url);
      const canvas = ctx.canvas;
      const mimeType = fmt === 'png' ? 'image/png' : 'image/webp';
      return new Promise((resolve, reject) => {
        canvas.toBlob(
          (blob) => {
            if (blob) resolve(blob);
            else reject(new Error('Conversion failed'));
          },
          mimeType,
          0.92
        );
      });
    },
    []
  );

  const downloadSingle = useCallback(async () => {
    if (!currentRes || !videoId) return;
    setDownloading(true);
    try {
      const blob = await convertImage(currentRes.url, format);
      const ext = format === 'jpg' ? 'jpg' : format;
      downloadBlob(blob, `thumbly-${videoId}-${currentRes.key}.${ext}`);
      setToast({ message: 'Download started!', type: 'success', id: Date.now() });
    } catch {
      setToast({ message: 'Download failed. Try a different format.', type: 'error', id: Date.now() });
    } finally {
      setDownloading(false);
    }
  }, [currentRes, videoId, format, convertImage, setToast]);

  const downloadAll = useCallback(async () => {
    if (!videoId) return;
    setDownloading(true);
    try {
      const { default: JSZip } = await import('jszip');
      const zip = new JSZip();
      const folder = zip.folder(`thumbly-${videoId}`);
      if (!folder) throw new Error('Failed to create zip folder');

      const ext = format === 'jpg' ? 'jpg' : format;
      for (const res of availableResolutions) {
        try {
          const blob = await convertImage(res.url, format);
          folder.file(`thumbly-${videoId}-${res.key}.${ext}`, blob);
        } catch {
          // skip failed conversions
        }
      }

      const zipBlob = await zip.generateAsync({ type: 'blob' });
      downloadBlob(zipBlob, `thumbly-${videoId}-all.zip`);
      setToast({ message: 'ZIP download started!', type: 'success', id: Date.now() });
    } catch {
      setToast({ message: 'Failed to create ZIP.', type: 'error', id: Date.now() });
    } finally {
      setDownloading(false);
    }
  }, [videoId, format, availableResolutions, convertImage, setToast]);

  const copyImage = useCallback(async () => {
    if (!currentRes) return;
    try {
      const blob = await convertImage(currentRes.url, 'png');
      await navigator.clipboard.write([
        new ClipboardItem({ 'image/png': blob }),
      ]);
      setToast({ message: 'Image copied to clipboard!', type: 'success', id: Date.now() });
    } catch {
      setToast({ message: 'Failed to copy image.', type: 'error', id: Date.now() });
    }
  }, [currentRes, convertImage, setToast]);

  const copyUrl = useCallback(async () => {
    if (!currentRes) return;
    try {
      await navigator.clipboard.writeText(currentRes.url);
      setToast({ message: 'Thumbnail URL copied!', type: 'success', id: Date.now() });
    } catch {
      setToast({ message: 'Failed to copy URL.', type: 'error', id: Date.now() });
    }
  }, [currentRes, setToast]);

  if (!videoId) {
    return (
      <div className="bg-zinc-900/40 border border-zinc-800/50 rounded-2xl p-6">
        <h3 className="text-sm font-semibold text-zinc-500 mb-2">Download</h3>
        <p className="text-xs text-zinc-600">Paste a YouTube URL to see download options</p>
      </div>
    );
  }

  return (
    <div className="bg-zinc-900/40 border border-zinc-800/50 rounded-2xl p-5 space-y-4">
      <h3 className="text-sm font-semibold text-zinc-300 flex items-center gap-2">
        <Download className="w-4 h-4 text-zinc-500" />
        Download
      </h3>

      <div className="grid grid-cols-2 gap-1.5">
        {availableResolutions.map((r) => (
          <button
            key={r.key}
            onClick={() => setSelectedResolution(r.key)}
            className={`h-8 rounded-lg text-xs font-medium transition-all duration-200 focus-ring border ${
              selectedResolution === r.key
                ? 'bg-zinc-700 text-white shadow-sm border-zinc-500'
                : 'bg-zinc-800/50 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800 border-transparent'
            }`}
          >
            {r.label}
          </button>
        ))}
      </div>

      <div className="flex gap-2">
        {(['jpg', 'png', 'webp'] as Format[]).map((f) => (
          <button
            key={f}
            onClick={() => setFormat(f)}
            className={`flex-1 h-9 rounded-lg text-xs font-medium transition-all duration-200 focus-ring border ${
              format === f
                ? 'bg-zinc-700 text-white shadow-sm border-zinc-500'
                : 'bg-zinc-800/50 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800 border-transparent'
            }`}
          >
            {f.toUpperCase()}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-2">
        <Button
          onClick={downloadSingle}
          loading={downloading}
          icon={<Download className="w-4 h-4" />}
          className="w-full"
        >
          Download
        </Button>
        <Button
          onClick={downloadAll}
          loading={downloading}
          variant="secondary"
          icon={<Package className="w-4 h-4" />}
          className="w-full"
        >
          All ZIP
        </Button>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <Button onClick={copyImage} variant="ghost" size="sm" icon={<ImageIcon className="w-3.5 h-3.5" />}>
          Copy Image
        </Button>
        <Button onClick={copyUrl} variant="ghost" size="sm" icon={<LinkIcon className="w-3.5 h-3.5" />}>
          Copy URL
        </Button>
      </div>
    </div>
  );
}
