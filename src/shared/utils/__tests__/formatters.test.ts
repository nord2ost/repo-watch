import {
    formatCompactNumber,
    formatUpdatedDate,
    getOptimizedAvatarUrl,
} from '../formatters';

describe('formatters utils', () => {
    it('formats numbers into compact k-notation correctly', () => {
        expect(formatCompactNumber(500)).toBe('500');
        expect(formatCompactNumber(1000)).toBe('1k');
        expect(formatCompactNumber(50818)).toBe('50.8k');
    });

    it('appends size parameter to avatar URLs properly', () => {
        expect(getOptimizedAvatarUrl('https://githubusercontent.com', 96)).toBe(
            'https://githubusercontent.com?s=96'
        );
        expect(getOptimizedAvatarUrl('https://githubusercontent.com', 96)).toBe(
            'https://githubusercontent.com?s=96'
        );
    });

    it('formats ISO date string to readable US format', () => {
        expect(formatUpdatedDate('2026-12-23T15:13:20Z')).toBe('Dec 23, 2026');
    });
});
