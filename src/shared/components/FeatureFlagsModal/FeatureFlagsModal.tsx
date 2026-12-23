import React, { memo, useMemo } from 'react';
import { View, Text, Modal, Switch, TouchableOpacity, Pressable } from 'react-native';
import { useAppStore, FeatureFlags } from 'src/shared/store/useAppStore';
import { useAppTheme } from 'src/shared/theme/useAppTheme';
import { createFeatureFlagsModalStyles } from './FeatureFlagsModal.styles';
import { Strings } from 'src/shared/constants/strings';

interface FeatureFlagsModalProps {
    visible: boolean;
    onClose: () => void;
}

export const FeatureFlagsModal = memo<FeatureFlagsModalProps>(({ visible, onClose }) => {
    const { theme } = useAppTheme();
    const styles = useMemo(() => createFeatureFlagsModalStyles(theme), [theme]);

    const featureFlags = useAppStore((s) => s.featureFlags);
    const toggleFeatureFlag = useAppStore((s) => s.toggleFeatureFlag);

    const flagKeys = Object.keys(featureFlags) as Array<keyof FeatureFlags>;

    return (
        <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
            <View style={styles.overlay}>
                <Pressable style={styles.backdrop} onPress={onClose} />
                <View style={styles.content}>
                    <View style={styles.header}>
                        <Text style={styles.title}>{Strings.featureFlags.modalTitle}</Text>
                        <TouchableOpacity onPress={onClose}>
                            <Text style={styles.closeText}>{Strings.featureFlags.doneButton}</Text>
                        </TouchableOpacity>
                    </View>

                    {flagKeys.map((flagKey, index) => (
                        <View
                            key={flagKey}
                            style={[
                                styles.flagRow,
                                index === flagKeys.length - 1 && styles.flagRowLast,
                            ]}
                        >
                            <Text style={styles.flagLabel}>{Strings.featureFlags.labels[flagKey]}</Text>
                            <Switch
                                value={featureFlags[flagKey]}
                                onValueChange={() => toggleFeatureFlag(flagKey)}
                                trackColor={{ true: theme.accent }}
                            />
                        </View>
                    ))}
                </View>
            </View>
        </Modal>
    );
});
