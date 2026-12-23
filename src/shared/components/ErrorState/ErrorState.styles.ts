import { StyleSheet } from 'react-native';
import { AppTheme } from 'src/shared/theme/colors';
import { Spacing, Radii } from 'src/shared/theme/tokens';

export const createErrorStateStyles = (theme: AppTheme) =>
    StyleSheet.create({
        container: {
            flex: 1,
            justifyContent: 'center',
            alignItems: 'center',
            padding: Spacing.xl,
        },
        title: {
            fontSize: 17,
            fontWeight: '600',
            color: theme.textPrimary,
            textAlign: 'center',
            marginBottom: Spacing.sm,
        },
        subtitle: {
            fontSize: 14,
            color: theme.textSecondary,
            textAlign: 'center',
            marginBottom: Spacing.lg,
        },
        button: {
            backgroundColor: theme.accent,
            paddingHorizontal: Spacing.xl,
            paddingVertical: Spacing.md,
            borderRadius: Radii.md,
        },
        buttonText: {
            color: '#FFFFFF',
            fontWeight: '600',
            fontSize: 14,
        },
    });
