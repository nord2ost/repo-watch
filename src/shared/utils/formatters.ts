// formats big numbers 50818 -> 50.8k
export const formatCompactNumber = (num: number): string => {
    if (num < 1000) return num.toString();
    return `${(num / 1000).toFixed(1).replace(/\.0$/, '')}k`;
};

// formats date to readable format
export const formatUpdatedDate = (isoDate: string): string => {
    try {
        const date = new Date(isoDate);
        return date.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
        });
    } catch {
        return isoDate;
    }
};

// optimization of avatar size to 96px
// since github returns the full image
export const getOptimizedAvatarUrl = (url: string, size = 96): string => {
    const separator = url.includes('?') ? '&' : '?';
    return `${url}${separator}s=${size}`;
};
