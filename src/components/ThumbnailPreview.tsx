import { useState } from 'react';
import { useStore } from '../stores/useStore';
import { Maximize2 } from 'lucide-react';
import Modal from './ui/Modal';
import Skeleton from './ui/Skeleton';

export default function ThumbnailPreview() {
  const videoId = useStore((s) => s.videoId);
  const resolutions = useStore((s) => s.resolutions);
  const selectedResolution = useStore((s) => s.selectedResolution);
  const loading = useStore((s) => s.loading);

  const [fullscreen, setFullscreen] = useState(false);
  const [imgLoaded, setImgLoaded] = useState(false);
  const [imgError, setImgError] = useState(false);

  const currentRes = resolutions.find((r) => r.key === selectedResolution) || resolutions.find((r) => r.available);

  if (loading) {
    return (
      <div className="bg-zinc-900/40 border border-zinc-800/50 rounded-2xl overflow-hidden">
        <Skeleton width="100%" height="240px" rounded="0" />
        <div className="p-4 space-y-2">
          <Skeleton width="60%" height="16px" />
          <Skeleton width="40%" height="12px" />
        </div>
      </div>
    );
  }

  if (!videoId || !currentRes?.available) {
    return (
      <div className="bg-zinc-900/40 border border-zinc-800/50 rounded-2xl p-8 text-center">
        <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-zinc-800/80 flex items-center justify-center">
          <svg className="w-7 h-7 text-zinc-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
          </svg>
        </div>
        <p className="text-sm text-zinc-500">Thumbnail preview will appear here</p>
      </div>
    );
  }

  const imgUrl = currentRes.url;

  return (
    <>
      <div className="relative bg-zinc-900/40 border border-zinc-800/50 rounded-2xl overflow-hidden group">
        {!imgError ? (
          <img
            src={imgUrl}
            alt={`YouTube thumbnail for video ${videoId}`}
            className={`w-full aspect-video object-cover transition-opacity duration-300 ${imgLoaded ? 'opacity-100' : 'opacity-0'}`}
            onLoad={() => setImgLoaded(true)}
            onError={() => {
              setImgError(true);
              setImgLoaded(true);
            }}
          />
        ) : (
          <div className="w-full aspect-video flex items-center justify-center bg-zinc-800/50">
            <div className="text-center">
              <svg className="w-10 h-10 text-zinc-600 mx-auto mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 9v2m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <p className="text-sm text-zinc-500">Failed to load thumbnail</p>
            </div>
          </div>
        )}

        {!imgLoaded && !imgError && (
          <div className="absolute inset-0 flex items-center justify-center">
            <Skeleton width="100%" height="100%" rounded="0" />
          </div>
        )}

        <div className="absolute top-3 right-3 flex gap-2">
          <button
            onClick={() => setFullscreen(true)}
            className="p-2 bg-black/80 hover:bg-black/90 rounded-lg backdrop-blur-sm transition-colors focus-ring border border-white/10"
            aria-label="View fullscreen"
          >
            <Maximize2 className="w-4 h-4 text-white/90" />
          </button>
        </div>

        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between pointer-events-none">
          <span className="px-2.5 py-1 bg-black/80 backdrop-blur-sm rounded-lg text-xs text-white/80">
            {currentRes.label}
          </span>
          <span className="px-2.5 py-1 bg-black/80 backdrop-blur-sm rounded-lg text-xs text-white/60 font-mono">
            {currentRes.width} x {currentRes.height}
          </span>
        </div>
      </div>

      <Modal open={fullscreen} onClose={() => setFullscreen(false)} title="Thumbnail Preview">
        <img src={imgUrl} alt={`Fullscreen thumbnail ${videoId}`} className="w-full rounded-lg" />
      </Modal>
    </>
  );
}
