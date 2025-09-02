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
