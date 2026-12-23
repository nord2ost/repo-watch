import React, { memo, useMemo } from 'react';
import { View, Text } from 'react-native';
import { useAppTheme } from 'src/shared/theme/useAppTheme';
import { createEmptyStateStyles } from './EmptyState.styles';

interface EmptyStateProps {
    title: string;
    subtitle: string;
}

export const EmptyState = memo<EmptyStateProps>(({ title, subtitle }) => {
    const { theme } = useAppTheme();
    const styles = useMemo(() => createEmptyStateStyles(theme), [theme]);

    return (
        <View style={styles.container}>
            <Text style={styles.title}>{title}</Text>
            <Text style={styles.subtitle}>{subtitle}</Text>
        </View>
    );
});
