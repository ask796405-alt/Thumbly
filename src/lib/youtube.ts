import { z } from 'zod';

const YOUTUBE_REGEX = /^(https?:\/\/)?(www\.)?(youtube\.com|youtu\.be)\/.+/;
const VIDEO_ID_REGEX = /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/;
const SHORTS_REGEX = /youtube\.com\/shorts\/([a-zA-Z0-9_-]{11})/;
const PLAYLIST_REGEX = /[&?]list=([a-zA-Z0-9_-]+)/;

export const urlSchema = z.string().regex(YOUTUBE_REGEX, 'Invalid YouTube URL');

export interface ParsedUrl {
  videoId: string | null;
  isValid: boolean;
  error: string | null;
  isPlaylist: boolean;
  isShorts: boolean;
  playlistId: string | null;
}

export function parseYouTubeUrl(url: string): ParsedUrl {
  const result: ParsedUrl = {
    videoId: null,
    isValid: false,
    error: null,
    isPlaylist: false,
    isShorts: false,
    playlistId: null,
  };

  const trimmed = url.trim();

  if (!trimmed) {
    result.error = 'Please paste a YouTube URL';
    return result;
  }

  if (!YOUTUBE_REGEX.test(trimmed)) {
    result.error = 'Not a valid YouTube URL';
    return result;
  }

  const match = trimmed.match(VIDEO_ID_REGEX);
  if (!match) {
    result.error = 'Could not extract video ID';
    return result;
  }

  result.videoId = match[1];
  result.isValid = true;
  result.isShorts = SHORTS_REGEX.test(trimmed);
  result.isPlaylist = PLAYLIST_REGEX.test(trimmed);

  const playlistMatch = trimmed.match(PLAYLIST_REGEX);
  if (playlistMatch) {
    result.playlistId = playlistMatch[1];
  }

  return result;
}

export function getYouTubeEmbedUrl(videoId: string): string {
  return `https://www.youtube.com/embed/${videoId}`;
}

export function getYouTubeWatchUrl(videoId: string): string {
  return `https://youtube.com/watch?v=${videoId}`;
}
