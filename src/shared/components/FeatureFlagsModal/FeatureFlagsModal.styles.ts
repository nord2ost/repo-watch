import { StyleSheet } from 'react-native';
import { AppTheme } from 'src/shared/theme/colors';
import { Spacing, Radii } from 'src/shared/theme/tokens';

export const createFeatureFlagsModalStyles = (theme: AppTheme) =>
    StyleSheet.create({
        overlay: {
            flex: 1,
            backgroundColor: 'rgba(0, 0, 0, 0.5)',
            justifyContent: 'flex-end',
        },
        backdrop: {
            ...StyleSheet.absoluteFill,
        },
        content: {
            backgroundColor: theme.surface,
            borderTopLeftRadius: Radii.lg,
            borderTopRightRadius: Radii.lg,
            padding: Spacing.xl,
            paddingBottom: Spacing.xl * 1.5,
        },
        header: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: Spacing.lg,
        },
        title: {
            fontSize: 18,
            fontWeight: '700',
            color: theme.textPrimary,
        },
        closeText: {
            fontSize: 15,
            color: theme.accent,
            fontWeight: '600',
        },
        flagRow: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            paddingVertical: Spacing.md,
            borderBottomWidth: StyleSheet.hairlineWidth,
            borderBottomColor: theme.border,
        },
        flagRowLast: {
            borderBottomWidth: 0,
        },
        flagLabel: {
            fontSize: 15,
            color: theme.textPrimary,
            fontWeight: '500',
        },
    });
