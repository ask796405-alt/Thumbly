import { create } from 'zustand';
import type { VideoInfo, ThumbnailResolution, AIAnalysis, ColorInfo, HistoryItem, ToastMessage, AppState, ThumbnailMetadata } from '../types';
import { parseYouTubeUrl } from '../lib/youtube';
import { detectAvailableResolutions, getBestAvailableResolution, getFileSizeFromUrl, formatFileSize } from '../lib/thumbnail';
import { extractColors } from '../lib/colors';
import { analyzeThumbnail } from '../lib/ai';
import { getHistory, addToHistory, removeFromHistory as removeHistoryItem, clearHistory as clearAllHistory } from '../lib/storage';

function gcd(a: number, b: number): number {
  return b === 0 ? a : gcd(b, a % b);
}

function computeAspectRatio(w: number, h: number): string {
  if (w === 0 || h === 0) return 'N/A';
  const g = gcd(w, h);
  return `${w / g}:${h / g}`;
}

function computeMetadata(resolution: ThumbnailResolution): ThumbnailMetadata {
  return {
    resolution: resolution.label,
    dimensions: `${resolution.width} x ${resolution.height}`,
    aspectRatio: computeAspectRatio(resolution.width, resolution.height),
    fileSize: 'Unknown',
    thumbnailUrl: resolution.url,
  };
}

interface AppStore extends AppState {
  setVideoId: (videoId: string) => void;
  processUrl: (url: string) => Promise<void>;
  setSelectedResolution: (key: string) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  setToast: (toast: ToastMessage | null) => void;
  loadHistory: () => void;
  removeFromHistory: (videoId: string) => void;
  clearHistory: () => void;
  reset: () => void;
}

export const useStore = create<AppStore>((set, get) => ({
  videoId: null,
  videoInfo: null,
  resolutions: [],
  selectedResolution: 'maxresdefault',
  metadata: null,
  analysis: null,
  palette: [],
  history: [],
  loading: false,
  error: null,
  toast: null,

  setVideoId: (videoId: string) => set({ videoId }),

  processUrl: async (url: string) => {
    const parsed = parseYouTubeUrl(url);

    if (!parsed.isValid || !parsed.videoId) {
      set({ error: parsed.error || 'Invalid URL', loading: false, videoId: null });
      return;
    }

    set({ loading: true, error: null, videoId: parsed.videoId, analysis: null, palette: [], metadata: null, resolutions: [] });

    try {
      const resolutions = await detectAvailableResolutions(parsed.videoId);
      const best = getBestAvailableResolution(resolutions);

      if (!best) {
        set({ error: 'No thumbnails found for this video', loading: false });
        return;
      }

      const videoInfo: VideoInfo = { videoId: parsed.videoId };
      const meta = computeMetadata(best);
      const historyItem: HistoryItem = {
        videoId: parsed.videoId,
        thumbnailUrl: best.url,
        timestamp: Date.now(),
      };
      const updatedHistory = addToHistory(historyItem);

      set({ resolutions, selectedResolution: best.key, videoInfo, metadata: meta, history: updatedHistory, loading: false });

      const [analysis, palette, fileSize] = await Promise.all([
        analyzeThumbnail(best.url).catch(() => null),
        extractColors(best.url).catch(() => []),
        getFileSizeFromUrl(best.url).catch(() => 0),
      ]);

      const updatedMeta = computeMetadata(best);
      if (fileSize > 0) updatedMeta.fileSize = formatFileSize(fileSize);

      set({ metadata: updatedMeta, analysis, palette });
    } catch (err) {
      set({ error: 'Something went wrong. Please try again.', loading: false });
    }
  },

  setSelectedResolution: (key: string) => {
    set({ selectedResolution: key });
    const { resolutions } = get();
    const res = resolutions.find((r) => r.key === key);
    if (res && res.available) {
      const meta = computeMetadata(res);
      getFileSizeFromUrl(res.url).then((size) => {
        if (size > 0) meta.fileSize = formatFileSize(size);
        set({ metadata: meta });
      }).catch(() => {
        set({ metadata: meta });
      });
    }
  },

  setLoading: (loading: boolean) => set({ loading }),

  setError: (error: string | null) => set({ error }),

  setToast: (toast: ToastMessage | null) => set({ toast }),

  loadHistory: () => {
    const history = getHistory();
    set({ history });
  },

  removeFromHistory: (videoId: string) => {
    const history = removeHistoryItem(videoId);
    set({ history });
  },

  clearHistory: () => {
    clearAllHistory();
    set({ history: [] });
  },

  reset: () => set({
    videoId: null,
    videoInfo: null,
    resolutions: [],
    selectedResolution: 'maxresdefault',
    metadata: null,
    analysis: null,
    palette: [],
    loading: false,
    error: null,
  }),
}));
