import { useStore } from '../stores/useStore';
import Progress from './ui/Progress';
import Skeleton from './ui/Skeleton';
import { Lightbulb, Sparkles } from 'lucide-react';

export default function AIPanel() {
  const analysis = useStore((s) => s.analysis);
  const loading = useStore((s) => s.loading);
  const videoId = useStore((s) => s.videoId);

  if (loading) {
    return (
      <div className="bg-zinc-900/40 border border-zinc-800/50 rounded-2xl p-5 space-y-4">
        <div className="flex items-center gap-2 mb-3">
          <Skeleton width="120px" height="16px" />
        </div>
        <Skeleton width="80px" height="80px" rounded="50%" className="mx-auto" />
        <div className="space-y-2">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} width="100%" height="24px" />
          ))}
        </div>
      </div>
    );
  }

  if (!videoId || !analysis) {
    return (
      <div className="bg-zinc-900/40 border border-zinc-800/50 rounded-2xl p-6">
        <h3 className="text-sm font-semibold text-zinc-500 mb-2">AI Analysis</h3>
        <p className="text-xs text-zinc-600">Analyze a thumbnail to see AI insights</p>
      </div>
    );
  }

  const metrics = [
    { label: 'Readability', value: analysis.readability, variant: 'default' as const },
    { label: 'Contrast', value: analysis.contrast, variant: 'primary' as const },
    { label: 'Emotion', value: analysis.emotion, variant: 'success' as const },
    { label: 'Composition', value: analysis.composition, variant: 'warning' as const },
    { label: 'Color Harmony', value: analysis.colorHarmony, variant: 'default' as const },
    { label: 'Brightness', value: analysis.brightness, variant: 'default' as const },
  ];

  const scoreColor =
    analysis.ctrScore >= 75 ? 'text-success' : analysis.ctrScore >= 50 ? 'text-warning' : 'text-red-400';

  return (
    <div className="bg-zinc-900/40 border border-zinc-800/50 rounded-2xl p-5 space-y-5">
      <h3 className="text-sm font-semibold text-zinc-300 flex items-center gap-2">
        <Sparkles className="w-4 h-4 text-accent" />
        AI Analysis
      </h3>

      <div className="flex flex-col items-center py-3">
        <div className="relative w-20 h-20 mb-2">
          <svg className="w-20 h-20 -rotate-90" viewBox="0 0 80 80">
            <circle cx="40" cy="40" r="34" fill="none" stroke="currentColor" strokeWidth="6" className="text-zinc-800" />
            <circle
              cx="40" cy="40" r="34"
              fill="none"
              stroke="currentColor"
              strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray={`${(analysis.ctrScore / 100) * 213.6} 213.6`}
              className={scoreColor}
            />
          </svg>
          <span className={`absolute inset-0 flex items-center justify-center text-xl font-bold ${scoreColor}`}>
            {analysis.ctrScore}%
          </span>
        </div>
        <p className="text-xs text-zinc-500">CTR Score</p>
      </div>

      <div className="space-y-3">
        {metrics.map((m) => (
          <Progress key={m.label} label={m.label} value={m.value} variant={m.variant} size="sm" />
        ))}
      </div>

      {analysis.suggestions.length > 0 && (
        <div className="pt-2 border-t border-zinc-800/50">
          <h4 className="text-xs font-semibold text-zinc-400 flex items-center gap-1.5 mb-2">
            <Lightbulb className="w-3.5 h-3.5 text-warning" />
            Suggestions
          </h4>
          <ul className="space-y-1.5">
            {analysis.suggestions.map((s, i) => (
              <li key={i} className="text-xs text-zinc-400 flex items-start gap-2">
                <span className="w-1 h-1 rounded-full bg-zinc-600 mt-1.5 shrink-0" />
                {s}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
