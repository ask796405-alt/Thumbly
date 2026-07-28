import { RESOLUTIONS } from './constants';
import type { ThumbnailResolution } from '../types';

const IMAGE_LOAD_TIMEOUT = 4000;

export function getThumbnailUrl(videoId: string, key: string): string {
  return `https://img.youtube.com/vi/${videoId}/${key}.jpg`;
}

export function checkImageAvailable(url: string): Promise<boolean> {
  return new Promise((resolve) => {
    const timer = setTimeout(() => {
      img.src = '';
      resolve(false);
    }, IMAGE_LOAD_TIMEOUT);

    const img = new Image();
    img.onload = () => {
      clearTimeout(timer);
      resolve(true);
    };
    img.onerror = () => {
      clearTimeout(timer);
      resolve(false);
    };
    img.src = url;
  });
}

export async function detectAvailableResolutions(videoId: string): Promise<ThumbnailResolution[]> {
  const checks = RESOLUTIONS.map(async (res) => {
    const url = getThumbnailUrl(videoId, res.key);
    const available = await checkImageAvailable(url);
    return {
      label: res.label,
      key: res.key,
      url,
      width: res.width,
      height: res.height,
      available,
    };
  });

  return Promise.all(checks);
}

export function getBestAvailableResolution(resolutions: ThumbnailResolution[]): ThumbnailResolution | null {
  for (const res of resolutions) {
    if (res.available) return res;
  }
  return resolutions.length > 0 ? resolutions[resolutions.length - 1] : null;
}

export function getFileSizeFromUrl(url: string): Promise<number> {
  return fetch(url, { method: 'HEAD' })
    .then((res) => {
      const size = res.headers.get('content-length');
      return size ? parseInt(size, 10) : 0;
    })
    .catch(() => 0);
}

export function formatFileSize(bytes: number): string {
  if (bytes === 0) return 'Unknown';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
