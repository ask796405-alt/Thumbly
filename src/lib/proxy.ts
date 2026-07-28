const CORS_PROXY = 'https://corsproxy.io/?url=';
const LOAD_TIMEOUT = 5000;

export function getProxyUrl(url: string): string {
  return `${CORS_PROXY}${encodeURIComponent(url)}`;
}

function loadWithTimeout(url: string, crossOrigin: boolean): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      img.src = '';
      reject(new Error('Image load timed out'));
    }, LOAD_TIMEOUT);

    const img = new Image();
    if (crossOrigin) img.crossOrigin = 'anonymous';
    img.onload = () => {
      clearTimeout(timer);
      resolve(img);
    };
    img.onerror = () => {
      clearTimeout(timer);
      reject(new Error('Image failed to load'));
    };
    img.src = url;
  });
}

export function loadImageWithCORS(url: string): Promise<HTMLImageElement> {
  return loadWithTimeout(url, true).catch(() => loadWithTimeout(getProxyUrl(url), true));
}

export async function loadImageToCanvas(url: string): Promise<CanvasRenderingContext2D> {
  const img = await loadImageWithCORS(url);
  const canvas = document.createElement('canvas');
  canvas.width = img.width;
  canvas.height = img.height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas not supported');
  ctx.drawImage(img, 0, 0);
  return ctx;
}

export async function fetchImageAsBlob(url: string): Promise<Blob> {
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), LOAD_TIMEOUT);
    const response = await fetch(url, { mode: 'cors', signal: controller.signal });
    clearTimeout(timeout);
    if (response.ok) return response.blob();
    throw new Error('Direct fetch failed');
  } catch {
    const proxyUrl = getProxyUrl(url);
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), LOAD_TIMEOUT);
    const response = await fetch(proxyUrl, { signal: controller.signal });
    clearTimeout(timeout);
    if (!response.ok) throw new Error('Proxy fetch also failed');
    return response.blob();
  }
}
