import React, { memo, useMemo } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { useAppTheme } from 'src/shared/theme/useAppTheme';
import { createErrorStateStyles } from './ErrorState.styles';

interface ErrorStateProps {
    title?: string;
    message: string;
    onRetry?: () => void;
    retryLabel?: string;
}

export const ErrorState = memo<ErrorStateProps>(
    ({
        title = 'Something went wrong',
        message,
        onRetry,
        retryLabel = 'Try Again',
    }) => {
        const { theme } = useAppTheme();
        const styles = useMemo(() => createErrorStateStyles(theme), [theme]);

        return (
            <View style={styles.container}>
                <Text style={styles.title} > {title} </Text>
                <Text style={styles.subtitle} > {message} </Text>
                {
                    onRetry ? (
                        <TouchableOpacity activeOpacity={0.8} style={styles.button} onPress={onRetry} >
                            <Text style={styles.buttonText}> {retryLabel} </Text>
                        </TouchableOpacity>
                    ) : null
                }
            </View>
        );
    }
);
