import { useEffect } from 'react';
import { useStore } from '../stores/useStore';
import { Clock, Trash2 } from 'lucide-react';

export default function RecentSearches() {
  const history = useStore((s) => s.history);
  const loadHistory = useStore((s) => s.loadHistory);
  const processUrl = useStore((s) => s.processUrl);
  const removeFromHistory = useStore((s) => s.removeFromHistory);
  const clearHistory = useStore((s) => s.clearHistory);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  if (history.length === 0) return null;

  return (
    <section className="max-w-3xl mx-auto px-4 sm:px-6 mt-8">
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-xs font-semibold text-zinc-400 uppercase tracking-wider flex items-center gap-1.5">
          <Clock className="w-3.5 h-3.5" />
          Recent Searches
        </h2>
        <button
          onClick={clearHistory}
          className="text-xs text-zinc-500 hover:text-zinc-300 transition-colors focus-ring rounded-md px-2 py-1 border border-current/10"
        >
          Clear all
        </button>
      </div>

      <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-none" role="list" aria-label="Recent thumbnail searches">
        {history.slice(0, 12).map((item) => (
          <div key={item.videoId} className="relative shrink-0 w-20 h-14" role="listitem">
            <img
              src={item.thumbnailUrl}
              alt=""
              className="absolute inset-0 w-full h-full object-cover rounded-xl border border-zinc-800/60"
              loading="lazy"
            />
            <button
              onClick={() => removeFromHistory(item.videoId)}
              className="absolute inset-y-0 left-0 w-5 flex items-center justify-center bg-primary hover:bg-red-600 transition-colors rounded-l-xl focus-ring z-10"
              aria-label={`Remove ${item.videoId} from history`}
            >
              <Trash2 className="w-3 h-3 text-white" />
            </button>
            <button
              onClick={() => processUrl(`https://youtube.com/watch?v=${item.videoId}`)}
              className="absolute inset-y-0 right-0 left-5 rounded-r-xl focus-ring z-10"
              aria-label={`View thumbnail for video ${item.videoId}`}
            />
          </div>
        ))}
      </div>
    </section>
  );
}
