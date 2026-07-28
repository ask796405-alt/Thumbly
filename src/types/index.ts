export interface VideoInfo {
  videoId: string;
}

export interface ThumbnailResolution {
  label: string;
  key: string;
  url: string;
  width: number;
  height: number;
  available: boolean;
}

export interface AIAnalysis {
  ctrScore: number;
  readability: number;
  contrast: number;
  emotion: number;
  composition: number;
  colorHarmony: number;
  brightness: number;
  suggestions: string[];
}

export interface ColorInfo {
  hex: string;
  rgb: string;
  hsl: string;
  count: number;
}

export interface HistoryItem {
  videoId: string;
  thumbnailUrl: string;
  timestamp: number;
}

export interface ThumbnailMetadata {
  resolution: string;
  dimensions: string;
  aspectRatio: string;
  fileSize: string;
  thumbnailUrl: string;
}

export interface AppState {
  videoId: string | null;
  videoInfo: VideoInfo | null;
  resolutions: ThumbnailResolution[];
  selectedResolution: string;
  metadata: ThumbnailMetadata | null;
  analysis: AIAnalysis | null;
  palette: ColorInfo[];
  history: HistoryItem[];
  loading: boolean;
  error: string | null;
  toast: ToastMessage | null;
}

export interface ToastMessage {
  message: string;
  type: 'success' | 'error' | 'info';
  id: number;
}
