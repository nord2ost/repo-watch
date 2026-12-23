import React, { memo, useMemo } from 'react';
import { View } from 'react-native';
import { AppTheme } from 'src/shared/theme/colors';
import { createRepoSkeletonStyles } from './RepoSkeleton.styles';

interface RepoSkeletonListProps {
    theme: AppTheme;
}

const SKELETON_ITEMS = [1, 2, 3, 4, 5];

export const RepoSkeletonList = memo<RepoSkeletonListProps>(({ theme }) => {
    const styles = useMemo(() => createRepoSkeletonStyles(theme), [theme]);

    return (
        <View style={styles.container}>
            {SKELETON_ITEMS.map((item) => (
                <View key={item} style={styles.card}>
                    <View style={styles.row}>
                        <View style={styles.avatar} />
                        <View style={styles.lines}>
                            <View style={styles.titleLine} />
                            <View style={styles.subLine} />
                        </View>
                    </View>
                    <View style={styles.descLine} />
                </View>
            ))}
        </View>
    );
});

