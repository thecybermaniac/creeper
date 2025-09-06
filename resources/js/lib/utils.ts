import { NamedColors } from '@/types';
import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

export const getStatusText = (status: string) => {
    switch (status) {
        case 'development':
            return 'Development';
        case 'production':
            return 'Production';
        default:
            return 'Unknown';
    }
};

export function formatFileSize(bytes: number): string {
  if (bytes === 0) return "0 B";

  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB", "TB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));

  const value = parseFloat((bytes / Math.pow(k, i)).toFixed(2));
  return `${value} ${sizes[i]}`;
}

export function getTotalSize(entries: { size: number | null }[]): number {
  return entries.reduce((acc, curr) => acc + (curr.size ?? 0), 0);
}

// TypeScript compatible color conversion function
export const convertColorToHex = (color: string): string => {
  let normalizedColor = color.trim().toLowerCase();

  // Handle named colors using a predefined map
  const namedColors: NamedColors = {
    black: '#000000',
    white: '#ffffff',
    red: '#ff0000',
    green: '#008000',
    blue: '#0000ff',
    yellow: '#ffff00',
    purple: '#800080',
    orange: '#ffa500',
    gray: '#808080',
    pink: '#ffc0cb',
    brown: '#a52a2a',
    cyan: '#00ffff',
    magenta: '#ff00ff',
    lime: '#00ff00',
    maroon: '#800000',
    navy: '#000080',
    olive: '#808000',
    teal: '#008080',
    silver: '#c0c0c0',
    gold: '#ffd700',
    // Extend this map with more named colors as needed
  };

  if (namedColors[normalizedColor]) {
    return namedColors[normalizedColor];
  }

  // Handle hex format (e.g., #fff, #ffffff)
  if (/^#([a-f0-9]{3}|[a-f0-9]{6})$/i.test(normalizedColor)) {
    if (normalizedColor.length === 4) {
      // Expand shorthand hex (e.g., #fff to #ffffff)
      return `#${normalizedColor.slice(1).split('').map(c => c + c).join('')}`;
    }
    return normalizedColor;
  }

  // Handle rgb/rgba format (e.g., rgb(255, 0, 0), rgba(255,0,0,0.5))
  const rgbMatch = normalizedColor.match(/^rgba?\((\d+%?),\s*(\d+%?),\s*(\d+%?)(?:,\s*[0-9.]+)?\)$/);
  if (rgbMatch) {
    const convertToHex = (val: string): string => {
      let num: number;
      if (val.includes('%')) {
        num = Math.round(parseInt(val, 10) * 255 / 100);
      } else {
        num = parseInt(val, 10);
      }
      num = Math.max(0, Math.min(255, num));
      return num.toString(16).padStart(2, '0');
    };

    const r = convertToHex(rgbMatch[1]);
    const g = convertToHex(rgbMatch[2]);
    const b = convertToHex(rgbMatch[3]);
    return `#${r}${g}${b}`;
  }

  // Handle hsl/hsla format (e.g., hsl(0, 100%, 50%), hsla(0,100%,50%,0.5))
  const hslMatch = normalizedColor.match(/^hsla?\((\d+%?),\s*(\d+%?),\s*(\d+%?)(?:,\s*[0-9.]+)?\)$/);
  if (hslMatch) {
    const h = parseInt(hslMatch[1]);
    let s = parseInt(hslMatch[2]);
    let l = parseInt(hslMatch[3]);

    // Normalize HSL values
    s = Math.max(0, Math.min(100, s)) / 100;
    l = Math.max(0, Math.min(100, l)) / 100;

    // Convert HSL to RGB
    const k = (n: number) => (n + h / 30) % 12;
    const a = s * Math.min(l, 1 - l);
    const f = (n: number) =>
      l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));

    const r = Math.round(f(0) * 255);
    const g = Math.round(f(8) * 255);
    const b = Math.round(f(4) * 255);

    return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
  }

  // Return black for invalid colors (or throw an error if preferred)
  console.warn('Invalid color format:', color);
  return '#000000';
};

export function formatRelativeTime(dateInput: string | Date): string {
    const date = new Date(dateInput);
    const now = new Date();
    const diff = date.getTime() - now.getTime(); // negative means past

    const units: Intl.RelativeTimeFormatUnit[] = ['year', 'month', 'week', 'day', 'hour', 'minute', 'second'];

    const rtf = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });

    const intervals: { [key in Intl.RelativeTimeFormatUnit]: number } = {
        year: 1000 * 60 * 60 * 24 * 365,
        years: 1000 * 60 * 60 * 24 * 365,
        quarter: (1000 * 60 * 60 * 24 * 365) / 4,
        quarters: (1000 * 60 * 60 * 24 * 365) / 4,
        month: 1000 * 60 * 60 * 24 * 30,
        months: 1000 * 60 * 60 * 24 * 30,
        week: 1000 * 60 * 60 * 24 * 7,
        weeks: 1000 * 60 * 60 * 24 * 7,
        day: 1000 * 60 * 60 * 24,
        days: 1000 * 60 * 60 * 24,
        hour: 1000 * 60 * 60,
        hours: 1000 * 60 * 60,
        minute: 1000 * 60,
        minutes: 1000 * 60,
        second: 1000,
        seconds: 1000,
    };

    for (const unit of units) {
        const diffInUnit = Math.round(diff / intervals[unit]);
        if (Math.abs(diffInUnit) >= 1) {
            return rtf.format(diffInUnit, unit);
        }
    }

    return 'just now';
}
