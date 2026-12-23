import { StyleSheet } from 'react-native';
import { AppTheme } from '../../../../shared/theme/colors';
import { Spacing, Radii } from '../../../../shared/theme/tokens';

export const createRepoSkeletonStyles = (theme: AppTheme) =>
    StyleSheet.create({
        container: {
            paddingTop: Spacing.sm,
        },
        card: {
            marginHorizontal: Spacing.lg,
            marginVertical: 6,
            padding: Spacing.lg,
            borderRadius: Radii.lg,
            borderWidth: 1,
            backgroundColor: theme.surface,
            borderColor: theme.border,
        },
        row: {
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
        lines: {
            flex: 1,
            gap: 6,
        },
        titleLine: {
            height: 14,
            width: '60%',
            borderRadius: Radii.sm,
            backgroundColor: theme.skeleton,
        },
        subLine: {
            height: 10,
            width: '35%',
            borderRadius: Radii.sm,
            backgroundColor: theme.skeleton,
        },
        descLine: {
            height: 12,
            width: '90%',
            borderRadius: Radii.sm,
            marginTop: 14,
            backgroundColor: theme.skeleton,
        },
    });
