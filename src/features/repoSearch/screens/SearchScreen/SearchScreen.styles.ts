import { StyleSheet } from 'react-native';
import { AppTheme } from 'src/shared/theme/colors';
import { Spacing } from 'src/shared/theme/tokens';

export const createSearchScreenStyles = (theme: AppTheme) =>
    StyleSheet.create({
        container: {
            flex: 1,
            backgroundColor: theme.background,
        },
        listContent: {
            paddingVertical: Spacing.sm,
        },
        footerLoader: {
            paddingVertical: Spacing.lg,
            alignItems: 'center',
        },
    });
