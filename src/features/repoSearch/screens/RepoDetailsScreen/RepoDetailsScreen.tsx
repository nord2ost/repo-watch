import React, { useMemo, useCallback } from 'react';
import { ScrollView, View, Text, TouchableOpacity, Linking, Alert } from 'react-native';
import FastImage from 'react-native-fast-image';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from 'src/navigation/types';
import { useAppStore } from 'src/shared/store/useAppStore';
import { getOptimizedAvatarUrl } from 'src/shared/utils/formatters';
import { getRepoDetailsStyles } from './RepoDetailsScreen.styles';
import { useAppTheme } from 'src/shared/theme/useAppTheme';
import { Strings } from 'src/shared/constants/strings';

type Props = NativeStackScreenProps<RootStackParamList, 'RepoDetails'>;

export const RepoDetailsScreen: React.FC<Props> = ({ route }) => {
    const { repo } = route.params;
    const { theme } = useAppTheme();
    const showRepoTopics = useAppStore((s) => s.featureFlags.showRepoTopics);

    const styles = getRepoDetailsStyles(theme);

    const avatarUrl = useMemo(
        () => getOptimizedAvatarUrl(repo.owner.avatar_url, 160),
        [repo.owner.avatar_url]
    );

    const hasValidRepoUrl = repo.html_url.trim().length > 0;

    const handleOpenGitHub = useCallback(async () => {
        const url = repo.html_url.trim();
        if (!url) return;

        try {
            await Linking.openURL(url);
        } catch {
            Alert.alert(Strings.search.errorTitle, Strings.search.errorFallback);
        }
    }, [repo.html_url]);

    return (
        <ScrollView style={styles.container} contentContainerStyle={styles.content}>
            <View style={styles.ownerCard}>
                {avatarUrl ? (
                    <FastImage
                        source={{
                            uri: avatarUrl,
                            priority: FastImage.priority.high,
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
                        <Text style={styles.repoTitle}>
                            {repo.owner.login.charAt(0).toUpperCase()}
                        </Text>
                    </View>
                )}

                <View style={styles.ownerInfo}>
                    <Text style={styles.repoTitle}>{repo.name}</Text>
                    <Text style={styles.ownerLogin}>
                        {Strings.repoDetails.byPrefix} {repo.owner.login}
                    </Text>
                </View>
            </View>

            <View style={styles.statsGrid}>
                <View style={styles.statItem}>
                    <Text style={styles.statValue}>{repo.formattedStars}</Text>
                    <Text style={styles.statLabel}>{Strings.repoDetails.stats.stars}</Text>
                </View>
                <View style={styles.statItem}>
                    <Text style={styles.statValue}>{repo.formattedForks}</Text>
                    <Text style={styles.statLabel}>{Strings.repoDetails.stats.forks}</Text>
                </View>
                <View style={styles.statItem}>
                    <Text style={styles.statValue}>{repo.formattedIssues}</Text>
                    <Text style={styles.statLabel}>{Strings.repoDetails.stats.issues}</Text>
                </View>
            </View>

            <View style={styles.section}>
                <Text style={styles.sectionTitle}>{Strings.repoDetails.sections.about}</Text>
                <Text style={styles.descriptionText}>
                    {repo.description || Strings.repoDetails.noDescription}
                </Text>
            </View>

            <View style={styles.section}>
                <Text style={styles.sectionTitle}>{Strings.repoDetails.sections.details}</Text>
                <View style={styles.metaRow}>
                    <Text style={styles.metaLabel}>{Strings.repoDetails.meta.language}</Text>
                    <Text style={styles.metaValue}>
                        {repo.language || Strings.repoDetails.meta.notSpecified}
                    </Text>
                </View>
                <View style={styles.metaRow}>
                    <Text style={styles.metaLabel}>{Strings.repoDetails.meta.license}</Text>
                    <Text style={styles.metaValue}>
                        {repo.license?.name || Strings.repoDetails.meta.noLicense}
                    </Text>
                </View>
                <View style={[styles.metaRow, styles.metaRowLast]}>
                    <Text style={styles.metaLabel}>{Strings.repoDetails.meta.lastUpdated}</Text>
                    <Text style={styles.metaValue}>{repo.formattedUpdatedAt}</Text>
                </View>
            </View>

            {showRepoTopics && repo.topics.length > 0 ? (
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>{Strings.repoDetails.sections.topics}</Text>
                    <View style={styles.topicsContainer}>
                        {repo.topics.map((topic) => (
                            <View key={topic} style={styles.topicBadge}>
                                <Text style={styles.topicText}>{topic}</Text>
                            </View>
                        ))}
                    </View>
                </View>
            ) : null}

            {hasValidRepoUrl ? (
                <TouchableOpacity
                    activeOpacity={0.8}
                    style={styles.ctaButton}
                    onPress={handleOpenGitHub}
                >
                    <Text style={styles.ctaButtonText}>
                        {Strings.repoDetails.openInGithubButton}
                    </Text>
                </TouchableOpacity>
            ) : null}
        </ScrollView>
    );
};
