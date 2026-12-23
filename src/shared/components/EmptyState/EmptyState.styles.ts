import { StyleSheet } from 'react-native';
import { AppTheme } from 'src/shared/theme/colors';
import { Spacing } from 'src/shared/theme/tokens';

export const createEmptyStateStyles = (theme: AppTheme) =>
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
        },
    });
