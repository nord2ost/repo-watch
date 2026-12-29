import { StyleSheet } from 'react-native';
import { AppTheme } from 'src/shared/theme/colors';
import { Spacing, Radii } from 'src/shared/theme/tokens';

const stylesCache = new WeakMap<AppTheme, ReturnType<typeof buildStyles>>();

const buildStyles = (theme: AppTheme) =>
    StyleSheet.create({
        container: {
            flex: 1,
            backgroundColor: theme.background,
        },
        content: {
            padding: Spacing.lg,
            paddingBottom: Spacing.xl * 2,
        },
        ownerCard: {
            flexDirection: 'row',
            alignItems: 'center',
            padding: Spacing.lg,
            backgroundColor: theme.surface,
            borderRadius: Radii.lg,
            borderWidth: 1,
            borderColor: theme.border,
            marginBottom: Spacing.lg,
        },
        avatar: {
            width: 56,
            height: 56,
            borderRadius: 28,
            marginRight: Spacing.md,
            backgroundColor: theme.skeleton,
        },
        ownerInfo: {
            flex: 1,
        },
        repoTitle: {
            fontSize: 20,
            fontWeight: '700',
            color: theme.textPrimary,
        },
        ownerLogin: {
            fontSize: 14,
            color: theme.textSecondary,
            marginTop: 2,
        },
        statsGrid: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            backgroundColor: theme.surface,
            borderRadius: Radii.lg,
            borderWidth: 1,
            borderColor: theme.border,
            padding: Spacing.lg,
            marginBottom: Spacing.lg,
        },
        statItem: {
            alignItems: 'center',
            flex: 1,
        },
        statValue: {
            fontSize: 18,
            fontWeight: '700',
            color: theme.textPrimary,
        },
        statLabel: {
            fontSize: 12,
            color: theme.textSecondary,
            marginTop: Spacing.xs,
        },
        section: {
            backgroundColor: theme.surface,
            borderRadius: Radii.lg,
            borderWidth: 1,
            borderColor: theme.border,
            padding: Spacing.lg,
            marginBottom: Spacing.lg,
        },
        sectionTitle: {
            fontSize: 14,
            fontWeight: '600',
            color: theme.textSecondary,
            textTransform: 'uppercase',
            letterSpacing: 0.5,
            marginBottom: Spacing.sm,
        },
        descriptionText: {
            fontSize: 15,
            lineHeight: 22,
            color: theme.textPrimary,
        },
        metaRow: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            paddingVertical: Spacing.sm,
            borderBottomWidth: StyleSheet.hairlineWidth,
            borderBottomColor: theme.border,
        },
        metaRowLast: {
            borderBottomWidth: 0,
            paddingBottom: 0,
        },
        metaLabel: {
            fontSize: 14,
            color: theme.textSecondary,
        },
        metaValue: {
            fontSize: 14,
            fontWeight: '600',
            color: theme.textPrimary,
        },
        topicsContainer: {
            flexDirection: 'row',
            flexWrap: 'wrap',
            gap: Spacing.sm,
        },
        topicBadge: {
            backgroundColor: theme.surfaceSecondary,
            paddingHorizontal: Spacing.md,
            paddingVertical: Spacing.xs + 2,
            borderRadius: Radii.full,
        },
        topicText: {
            fontSize: 12,
            fontWeight: '500',
            color: theme.accent,
        },
        ctaButton: {
            backgroundColor: theme.accent,
            paddingVertical: Spacing.md + 2,
            borderRadius: Radii.md,
            alignItems: 'center',
            marginTop: Spacing.sm,
        },
        ctaButtonText: {
            color: '#FFFFFF',
            fontSize: 16,
            fontWeight: '600',
        },
    });

export const getRepoDetailsStyles = (theme: AppTheme) => {
    let cached = stylesCache.get(theme);
    if (!cached) {
        cached = buildStyles(theme);
        stylesCache.set(theme, cached);
    }
    return cached;
};
