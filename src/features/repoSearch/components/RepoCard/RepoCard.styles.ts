import { StyleSheet } from 'react-native';
import { AppTheme } from 'src/shared/theme/colors';
import { Spacing, Radii } from 'src/shared/theme/tokens';

const stylesCache = new WeakMap<AppTheme, ReturnType<typeof buildStyles>>();

const buildStyles = (theme: AppTheme) =>
    StyleSheet.create({
        card: {
            marginHorizontal: Spacing.lg,
            marginVertical: 6,
            borderRadius: Radii.lg,
            borderWidth: 1,
            backgroundColor: theme.surface,
            borderColor: theme.border,
        },
        cardDefault: {
            padding: Spacing.lg,
        },
        cardCompact: {
            padding: Spacing.md,
        },
        header: {
            flexDirection: 'row',
            alignItems: 'center',
        },
        avatar: {
            width: 36,
            height: 36,
            borderRadius: 18,
            marginRight: Spacing.md,
            backgroundColor: theme.skeleton,
        },
        titleContainer: {
            flex: 1,
        },
        repoName: {
            fontSize: 16,
            fontWeight: '600',
            color: theme.accent,
        },
        updatedText: {
            fontSize: 12,
            marginTop: 2,
            color: theme.textSecondary,
        },
        description: {
            fontSize: 14,
            lineHeight: 20,
            marginTop: 10,
            color: theme.textPrimary,
        },
        footer: {
            flexDirection: 'row',
            alignItems: 'center',
            marginTop: Spacing.md,
            gap: Spacing.lg,
        },
        badge: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: Spacing.xs,
        },
        starIcon: {
            fontSize: 14,
            color: theme.star,
        },
        langDot: {
            width: 8,
            height: 8,
            borderRadius: Radii.sm,
            backgroundColor: theme.accent,
        },
        metaText: {
            fontSize: 13,
            fontWeight: '500',
            color: theme.textSecondary,
        },
    });

export const getRepoCardStyles = (theme: AppTheme) => {
    let cached = stylesCache.get(theme);
    if (!cached) {
        cached = buildStyles(theme);
        stylesCache.set(theme, cached);
    }
    return cached;
};
