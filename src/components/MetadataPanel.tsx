import { useStore } from '../stores/useStore';
import { Info } from 'lucide-react';
import Skeleton from './ui/Skeleton';

export default function MetadataPanel() {
  const metadata = useStore((s) => s.metadata);
  const videoId = useStore((s) => s.videoId);
  const loading = useStore((s) => s.loading);

  if (loading) {
    return (
      <div className="bg-zinc-900/40 border border-zinc-800/50 rounded-2xl p-5 space-y-3">
        <Skeleton width="80px" height="16px" />
        {[1, 2, 3, 4, 5].map((i) => (
          <Skeleton key={i} width="100%" height="14px" />
        ))}
      </div>
    );
  }

  if (!videoId || !metadata) {
    return (
      <div className="bg-zinc-900/40 border border-zinc-800/50 rounded-2xl p-6">
        <h3 className="text-sm font-semibold text-zinc-500 mb-2 flex items-center gap-2">
          <Info className="w-4 h-4" />
          Metadata
        </h3>
        <p className="text-xs text-zinc-600">Paste a YouTube URL to see metadata</p>
      </div>
    );
  }

  const rows = [
    { label: 'Video ID', value: videoId, mono: true },
    { label: 'Resolution', value: metadata.resolution },
    { label: 'Dimensions', value: metadata.dimensions },
    { label: 'Aspect Ratio', value: metadata.aspectRatio },
    { label: 'File Size', value: metadata.fileSize },
    { label: 'Thumbnail URL', value: metadata.thumbnailUrl, mono: true },
  ];

  return (
    <div className="bg-zinc-900/40 border border-zinc-800/50 rounded-2xl p-5">
      <h3 className="text-sm font-semibold text-zinc-300 mb-4 flex items-center gap-2">
        <Info className="w-4 h-4 text-zinc-500" />
        Metadata
      </h3>
      <dl className="space-y-0">
        {rows.map((row) => (
          <div key={row.label} className="flex justify-between items-center py-2 border-b border-zinc-800/50 last:border-b-0">
            <dt className="text-xs text-zinc-500">{row.label}</dt>
            <dd
              className={`text-xs text-zinc-300 text-right max-w-[60%] truncate ${row.mono ? 'font-mono' : ''}`}
              title={row.value}
            >
              {row.value}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
