import { useState } from 'react';
import { useStore } from '../stores/useStore';
import { Palette, Copy, Check } from 'lucide-react';
import Skeleton from './ui/Skeleton';

export default function ColorPalette() {
  const palette = useStore((s) => s.palette);
  const loading = useStore((s) => s.loading);
  const videoId = useStore((s) => s.videoId);
  const setToast = useStore((s) => s.setToast);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  const copyColor = async (hex: string, index: number) => {
    try {
      await navigator.clipboard.writeText(hex);
      setCopiedIndex(index);
      setToast({ message: `Copied ${hex}`, type: 'success', id: Date.now() });
      setTimeout(() => setCopiedIndex(null), 2000);
    } catch {
      setToast({ message: 'Failed to copy', type: 'error', id: Date.now() });
    }
  };

  if (loading) {
    return (
      <div className="bg-zinc-900/40 border border-zinc-800/50 rounded-2xl p-5 space-y-3">
        <Skeleton width="100px" height="16px" />
        <div className="flex gap-2">
          {[1, 2, 3, 4, 5].map((i) => (
            <Skeleton key={i} width="48px" height="48px" rounded="12px" />
          ))}
        </div>
      </div>
    );
  }

  if (!videoId || palette.length === 0) {
    return (
      <div className="bg-zinc-900/40 border border-zinc-800/50 rounded-2xl p-6">
        <h3 className="text-sm font-semibold text-zinc-500 mb-2">Color Palette</h3>
        <p className="text-xs text-zinc-600">Extract colors from a thumbnail</p>
      </div>
    );
  }

  return (
    <div className="bg-zinc-900/40 border border-zinc-800/50 rounded-2xl p-5">
      <h3 className="text-sm font-semibold text-zinc-300 flex items-center gap-2 mb-4">
        <Palette className="w-4 h-4 text-zinc-500" />
        Color Palette
      </h3>

      <div className="flex gap-2.5 flex-wrap">
        {palette.map((color, i) => (
          <button
            key={i}
            onClick={() => copyColor(color.hex, i)}
            className="group relative flex flex-col items-center gap-1.5 focus-ring rounded-xl"
            aria-label={`Copy ${color.hex}`}
            title={color.hex}
          >
            <div
              className="w-12 h-12 rounded-xl border border-white/10 shadow-lg transition-transform duration-200 group-hover:scale-110 group-hover:shadow-xl group-hover:border-white/20"
              style={{ backgroundColor: color.hex }}
            >
              <div className="flex items-center justify-center w-full h-full opacity-0 group-hover:opacity-100 transition-opacity">
                {copiedIndex === i ? (
                  <Check className="w-4 h-4 text-white drop-shadow-lg" />
                ) : (
                  <Copy className="w-4 h-4 text-white drop-shadow-lg" />
                )}
              </div>
            </div>
            <span className="text-[10px] font-mono text-zinc-500 group-hover:text-zinc-300 transition-colors">
              {color.hex}
            </span>
          </button>
        ))}
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2">
        {palette.slice(0, 4).map((color, i) => (
          <button
            key={i}
            onClick={() => copyColor(color.hex, i)}
            className="flex items-center gap-2.5 p-2 rounded-lg hover:bg-zinc-800/50 transition-colors text-left focus-ring"
          >
            <div className="w-6 h-6 rounded-lg shrink-0 border border-white/5" style={{ backgroundColor: color.hex }} />
            <div className="min-w-0">
              <p className="text-xs font-mono text-zinc-300 truncate">{color.hex}</p>
              <p className="text-[10px] text-zinc-500 truncate">{color.rgb}</p>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
