import React, { memo, useMemo } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import FastImage from 'react-native-fast-image';
import { Repository } from 'src/features/repoSearch/api/github.schema';
import { AppTheme } from 'src/shared/theme/colors';
import { createRepoCardStyles } from './RepoCard.styles';

type RepoCardStyles = ReturnType<typeof createRepoCardStyles>;

interface RepoCardProps {
    repo: Repository;
    theme: AppTheme;
    styles?: RepoCardStyles;
    isCompact: boolean;
    onPress: (repo: Repository) => void;
}

export const RepoCard = memo<RepoCardProps>(
    ({ repo, theme, styles: externalStyles, isCompact, onPress }) => {
        const fallbackStyles = useMemo(() => createRepoCardStyles(theme), [theme]);
        const styles = externalStyles ?? fallbackStyles;

        const handlePress = () => onPress(repo);

        return (
            <TouchableOpacity
                activeOpacity={0.7}
                onPress={handlePress}
                style={[styles.card, isCompact ? styles.cardCompact : styles.cardDefault]}
            >
                <View style={styles.header}>
                    {repo.optimizedAvatarUrl ? (
                        <FastImage
                            source={{
                                uri: repo.optimizedAvatarUrl,
                                priority: FastImage.priority.normal,
                                cache: FastImage.cacheControl.immutable,
                            }}
                            style={styles.avatar}
                        />
                    ) : (
                        <View
                            style={[
                                styles.avatar,
                                { justifyContent: 'center', alignItems: 'center' },
                            ]}
                        >
                            <Text style={styles.repoName}>
                                {repo.owner.login.charAt(0).toUpperCase()}
                            </Text>
                        </View>
                    )}

                    <View style={styles.titleContainer}>
                        <Text style={styles.repoName} numberOfLines={1}>
                            {repo.full_name}
                        </Text>
                        <Text style={styles.updatedText}>
                            Updated {repo.formattedUpdatedAt}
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
                        <Text style={styles.metaText}>{repo.formattedStars}</Text>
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
    }
);
