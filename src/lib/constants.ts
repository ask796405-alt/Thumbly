export const YOUTUBE_THUMBNAIL_BASE = 'https://img.youtube.com/vi';

export const RESOLUTIONS = [
  { label: 'Max Resolution', key: 'maxresdefault', width: 1280, height: 720 },
  { label: 'Standard', key: 'sddefault', width: 640, height: 480 },
  { label: 'High Quality', key: 'hqdefault', width: 480, height: 360 },
  { label: 'Medium Quality', key: 'mqdefault', width: 320, height: 180 },
] as const;

export const APP_NAME = 'Thumbly';
export const APP_DESCRIPTION = 'Download YouTube thumbnails in highest quality. AI-powered analysis, color extraction, and inspiration for creators.';
export const APP_URL = 'https://thumbly.app';
