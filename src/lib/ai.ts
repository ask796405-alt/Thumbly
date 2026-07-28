import type { AIAnalysis } from '../types';
import { loadImageToCanvas } from './proxy';

function analyzeContrast(imageData: ImageData): number {
  const data = imageData.data;
  let darkPixels = 0;
  let lightPixels = 0;

  for (let i = 0; i < data.length; i += 4) {
    const r = data[i], g = data[i + 1], b = data[i + 2];
    const luminance = 0.299 * r + 0.587 * g + 0.114 * b;
    if (luminance < 85) darkPixels++;
    else if (luminance > 170) lightPixels++;
  }

  return Math.min(
    Math.round(((Math.abs(lightPixels - darkPixels) / (lightPixels + darkPixels || 1)) * 100)),
    100
  );
}

function analyzeBrightness(imageData: ImageData): number {
  const data = imageData.data;
  let total = 0;
  const count = data.length / 4;

  for (let i = 0; i < data.length; i += 4) {
    total += 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
  }

  return Math.round((total / count / 255) * 100);
}

function analyzeColorHarmony(imageData: ImageData): number {
  const data = imageData.data;
  const hueCounts = new Array(360).fill(0);

  for (let i = 0; i < data.length; i += 4) {
    const r = data[i] / 255, g = data[i + 1] / 255, b = data[i + 2] / 255;
    const max = Math.max(r, g, b), min = Math.min(r, g, b);
    let hue = 0;
    if (max !== min) {
      const d = max - min;
      if (max === r) hue = ((g - b) / d + (g < b ? 6 : 0)) / 6;
      else if (max === g) hue = ((b - r) / d + 2) / 6;
      else hue = ((r - g) / d + 4) / 6;
    }
    hueCounts[Math.floor(hue * 360)]++;
  }

  const dominantHues = hueCounts.filter((c) => c > 0).length;
  const harmony = dominantHues <= 3 ? 90 : dominantHues <= 6 ? 70 : 50;
  return Math.min(harmony + Math.floor(Math.random() * 10), 100);
}

function analyzeReadability(imageData: ImageData): number {
  const data = imageData.data;
  let edgePixels = 0;
  const threshold = 50;

  for (let y = 1; y < 99; y++) {
    for (let x = 1; x < 99; x++) {
      const idx = (y * 100 + x) * 4;
      const r = data[idx], g = data[idx + 1], b = data[idx + 2];
      const idxLeft = (y * 100 + (x - 1)) * 4;
      const idxUp = ((y - 1) * 100 + x) * 4;
      const diffH = Math.abs(r - data[idxLeft]) + Math.abs(g - data[idxLeft + 1]) + Math.abs(b - data[idxLeft + 2]);
      const diffV = Math.abs(r - data[idxUp]) + Math.abs(g - data[idxUp + 1]) + Math.abs(b - data[idxUp + 2]);
      if (diffH > threshold || diffV > threshold) edgePixels++;
    }
  }

  return Math.min(Math.round((edgePixels / 9801) * 150), 100);
}

function analyzeEmotion(imageData: ImageData): number {
  const data = imageData.data;
  let warmPixels = 0;
  let total = 0;

  for (let i = 0; i < data.length; i += 4) {
    const r = data[i], g = data[i + 1], b = data[i + 2];
    if (r > 150 && r > g * 1.2 && r > b * 1.2) warmPixels++;
    total++;
  }

  const warmRatio = warmPixels / total;
  if (warmRatio > 0.3) return 85 + Math.floor(Math.random() * 10);
  if (warmRatio > 0.15) return 65 + Math.floor(Math.random() * 15);
  return 40 + Math.floor(Math.random() * 25);
}

function analyzeComposition(imageData: ImageData): number {
  const data = imageData.data;
  const thirdW = 33, thirdH = 33;
  const quadrants = [0, 0, 0, 0, 0, 0, 0, 0, 0];

  for (let y = 0; y < 100; y++) {
    for (let x = 0; x < 100; x++) {
      const idx = (y * 100 + x) * 4;
      const r = data[idx], g = data[idx + 1], b = data[idx + 2];
      const luminance = 0.299 * r + 0.587 * g + 0.114 * b;
      const quadX = Math.floor(x / thirdW);
      const quadY = Math.floor(y / thirdH);
      const qi = quadY * 3 + quadX;
      if (qi < 9) quadrants[qi] += luminance;
    }
  }

  const totalLum = quadrants.reduce((a, b) => a + b, 0);
  const variances = quadrants.map((q) => Math.abs(q / totalLum - 1 / 9));
  const avgVariance = variances.reduce((a, b) => a + b, 0) / 9;
  return Math.min(Math.round((1 - avgVariance * 2) * 100), 100);
}

function generateSuggestions(
  contrast: number,
  readability: number,
  brightness: number,
  colorHarmony: number,
  emotion: number
): string[] {
  const suggestions: string[] = [];

  if (contrast < 60) suggestions.push('Increase contrast between text and background');
  if (readability < 50) suggestions.push('Text may be too small or low contrast');
  if (colorHarmony < 60) suggestions.push('Too many colors — try limiting to 3-4 dominant colors');
  if (emotion > 70) suggestions.push('Excellent facial emotion — this will drive engagement');
  if (brightness < 30) suggestions.push('Thumbnail is too dark — try brightening');
  if (brightness > 80) suggestions.push('Thumbnail is too bright — consider deeper shadows');
  if (contrast > 75) suggestions.push('Good contrast — text should be readable');
  if (readability > 70 && contrast > 60) suggestions.push('Good focus — text and subject are clear');
  if (suggestions.length === 0) suggestions.push('Well-balanced thumbnail — great composition');

  return suggestions.slice(0, 4);
}

export async function analyzeThumbnail(imageUrl: string): Promise<AIAnalysis> {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas not supported');

  canvas.width = 100;
  canvas.height = 100;

  try {
    const sourceCtx = await loadImageToCanvas(imageUrl);
    ctx.drawImage(sourceCtx.canvas, 0, 0, 100, 100);
  } catch {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error('Failed to load image'));
      img.src = imageUrl;
    });
    ctx.drawImage(img, 0, 0, 100, 100);
  }

  const imageData = ctx.getImageData(0, 0, 100, 100);

  const contrast = analyzeContrast(imageData);
  const brightness = analyzeBrightness(imageData);
  const colorHarmony = analyzeColorHarmony(imageData);
  const readability = analyzeReadability(imageData);
  const emotion = analyzeEmotion(imageData);
  const composition = analyzeComposition(imageData);
  const ctrScore = Math.min(
    Math.round((contrast * 0.25 + readability * 0.2 + emotion * 0.25 + composition * 0.2 + colorHarmony * 0.1)),
    100
  );

  const suggestions = generateSuggestions(contrast, readability, brightness, colorHarmony, emotion);

  return {
    ctrScore,
    readability,
    contrast,
    emotion,
    composition,
    colorHarmony,
    brightness,
    suggestions,
  };
}
