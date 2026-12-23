import { StyleSheet } from 'react-native';
import { AppTheme } from 'src/shared/theme/colors';
import { Spacing, Radii } from 'src/shared/theme/tokens';

export const createSearchScreenStyles = (theme: AppTheme) =>
    StyleSheet.create({
        container: {
            flex: 1,
            backgroundColor: theme.background,
        },
        topBar: {
            paddingHorizontal: Spacing.lg,
            paddingTop: Spacing.md,
            paddingBottom: Spacing.sm,
            backgroundColor: theme.surface,
            borderBottomWidth: 1,
            borderBottomColor: theme.border,
        },
        headerRow: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: Spacing.md,
        },
        headerTitle: {
            fontSize: 22,
            fontWeight: '700',
            color: theme.textPrimary,
        },
        headerActions: {
            flexDirection: 'row',
            gap: Spacing.sm,
        },
        iconButton: {
            paddingHorizontal: Spacing.md,
            paddingVertical: Spacing.xs + 2,
            borderRadius: Radii.md,
            backgroundColor: theme.surfaceSecondary,
        },
        iconButtonText: {
            fontSize: 13,
            fontWeight: '600',
            color: theme.textPrimary,
        },
        searchInputContainer: {
            flexDirection: 'row',
            alignItems: 'center',
            backgroundColor: theme.surfaceSecondary,
            borderRadius: Radii.md,
            paddingHorizontal: Spacing.md,
            height: 42,
        },
        searchInput: {
            flex: 1,
            fontSize: 15,
            color: theme.textPrimary,
        },
        clearButton: {
            padding: Spacing.xs,
        },
        clearText: {
            fontSize: 14,
            color: theme.textSecondary,
            fontWeight: '600',
        },
        chipsRow: {
            flexDirection: 'row',
            flexWrap: 'wrap',
            gap: Spacing.sm,
            marginTop: Spacing.sm,
        },
        listContent: {
            paddingVertical: Spacing.sm,
        },
        centerState: {
            flex: 1,
            justifyContent: 'center',
            alignItems: 'center',
            padding: Spacing.xl,
        },
        stateTitle: {
            fontSize: 17,
            fontWeight: '600',
            color: theme.textPrimary,
            textAlign: 'center',
            marginBottom: Spacing.sm,
        },
        stateSubtitle: {
            fontSize: 14,
            color: theme.textSecondary,
            textAlign: 'center',
            marginBottom: Spacing.lg,
        },
        retryButton: {
            backgroundColor: theme.accent,
            paddingHorizontal: Spacing.xl,
            paddingVertical: Spacing.md,
            borderRadius: Radii.md,
        },
        retryButtonText: {
            color: '#FFFFFF',
            fontWeight: '600',
            fontSize: 14,
        },
        footerLoader: {
            paddingVertical: Spacing.lg,
            alignItems: 'center',
        },
        chip: {
            flexDirection: 'row',
            alignItems: 'center',
            backgroundColor: theme.surfaceSecondary,
            paddingLeft: Spacing.md,
            paddingRight: Spacing.sm,
            paddingVertical: Spacing.xs + 2,
            borderRadius: Radii.full,
            gap: 6,
        },
        chipText: {
            fontSize: 12,
            color: theme.textPrimary,
            fontWeight: '500',
        },
        chipCloseText: {
            fontSize: 11,
            color: theme.textSecondary,
            fontWeight: '700',
        },
    });
