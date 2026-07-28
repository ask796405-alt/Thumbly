import type { HistoryItem } from '../types';

const HISTORY_KEY = 'thumbly_history';
const MAX_HISTORY = 50;

export function getHistory(): HistoryItem[] {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    const items = JSON.parse(raw) as HistoryItem[];
    return items.sort((a, b) => b.timestamp - a.timestamp);
  } catch {
    return [];
  }
}

export function addToHistory(item: HistoryItem): HistoryItem[] {
  const history = getHistory();
  const existingIndex = history.findIndex((h) => h.videoId === item.videoId);
  if (existingIndex !== -1) {
    history.splice(existingIndex, 1);
  }
  history.unshift(item);
  const trimmed = history.slice(0, MAX_HISTORY);
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(trimmed));
  } catch {
    // localStorage full or unavailable
  }
  return trimmed;
}

export function removeFromHistory(videoId: string): HistoryItem[] {
  const history = getHistory().filter((h) => h.videoId !== videoId);
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
  } catch {
    // noop
  }
  return history;
}

export function clearHistory(): void {
  try {
    localStorage.removeItem(HISTORY_KEY);
  } catch {
    // noop
  }
}
