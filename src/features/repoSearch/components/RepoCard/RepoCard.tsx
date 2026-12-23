import React, { memo, useMemo } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import FastImage from 'react-native-fast-image';
import { Repository } from 'src/features/reposearch/api/github.schema';
import { AppTheme } from 'src/shared/theme/colors';
import {
    formatCompactNumber,
    formatUpdatedDate,
    getOptimizedAvatarUrl,
} from 'src/shared/utils/formatters';
import { createRepoCardStyles } from './RepoCard.styles';

interface RepoCardProps {
    repo: Repository;
    theme: AppTheme;
    isCompact: boolean;
    onPress: (repo: Repository) => void;
}

export const RepoCard = memo<RepoCardProps>(({ repo, theme, isCompact, onPress }) => {
    // Стилі перераховуються ТІЛЬКИ при зміні Dark/Light теми
    const styles = useMemo(() => createRepoCardStyles(theme), [theme]);

    const handlePress = () => onPress(repo);

    return (
        <TouchableOpacity
            activeOpacity={0.7}
            onPress={handlePress}
            style={[styles.card, isCompact ? styles.cardCompact : styles.cardDefault]}
        >
            <View style={styles.header}>
                <FastImage
                    source={{
                        uri: getOptimizedAvatarUrl(repo.owner.avatar_url, 96),
                        priority: FastImage.priority.normal,
                        cache: FastImage.cacheControl.immutable,
                    }}
                    style={styles.avatar}
                />
                <View style={styles.titleContainer}>
                    <Text style={styles.repoName} numberOfLines={1}>
                        {repo.full_name}
                    </Text>
                    <Text style={styles.updatedText}>
                        Updated {formatUpdatedDate(repo.updated_at)}
                    </Text>
                </View>
            </View>

            {!isCompact && repo.description ? (
                <Text style={styles.description} numberOfLines={2}>
                    {repo.description}
                </Text>
            ) : null}

            <View style={styles.footer}>
                <View style={styles.badge}>
                    <Text style={styles.starIcon}>★</Text>
                    <Text style={styles.metaText}>
                        {formatCompactNumber(repo.stargazers_count)}
                    </Text>
                </View>

                {repo.language ? (
                    <View style={styles.badge}>
                        <View style={styles.langDot} />
                        <Text style={styles.metaText}>{repo.language}</Text>
                    </View>
                ) : null}
            </View>
        </TouchableOpacity>
    );
});
