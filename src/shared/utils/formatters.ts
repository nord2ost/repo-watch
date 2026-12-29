const MONTHS = [
    'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
] as const;

export const formatCompactNumber = (num: number): string => {
    if (!Number.isFinite(num) || num < 0) return '0';
    if (num < 1000) return Math.floor(num).toString();
    if (num < 1_000_000) {
        return `${(num / 1000).toFixed(1).replace(/\.0$/, '')}k`;
    }
    return `${(num / 1_000_000).toFixed(1).replace(/\.0$/, '')}M`;
};

export const formatUpdatedDate = (isoDate: string): string => {
    if (!isoDate) return 'Unknown';
    const date = new Date(isoDate);
    if (Number.isNaN(date.getTime())) {
        return 'Unknown';
    }
    const month = MONTHS[date.getUTCMonth()];
    const day = date.getUTCDate();
    const year = date.getUTCFullYear();
    return `${month} ${day}, ${year}`;
};

export const getOptimizedAvatarUrl = (url: string, size = 96): string => {
    const trimmed = url.trim();
    if (!trimmed) return '';
    const separator = trimmed.includes('?') ? '&' : '?';
    return `${trimmed}${separator}s=${size}`;
};