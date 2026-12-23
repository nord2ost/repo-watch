import React, { useMemo } from 'react';
import { ScrollView, View, Text, TouchableOpacity, Linking } from 'react-native';
import FastImage from 'react-native-fast-image';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from 'src/navigation/types';
import { useAppStore } from 'src/shared/store/useAppStore';
import {
    formatCompactNumber,
    formatUpdatedDate,
    getOptimizedAvatarUrl,
} from 'src/shared/utils/formatters';
import { createRepoDetailsStyles } from './RepoDetailsScreen.styles';
import { useAppTheme } from 'src/shared/theme/useAppTheme';
import { Strings } from 'src/shared/constants/strings';

type Props = NativeStackScreenProps<RootStackParamList, 'RepoDetails'>;

export const RepoDetailsScreen: React.FC<Props> = ({ route }) => {
    const { repo } = route.params;
    const { theme } = useAppTheme();
    const showRepoTopics = useAppStore((s) => s.featureFlags.showRepoTopics);

    const styles = useMemo(() => createRepoDetailsStyles(theme), [theme]);

    const handleOpenGitHub = () => {
        Linking.openURL(repo.html_url);
    };

    return (
        <ScrollView style={styles.container} contentContainerStyle={styles.content}>
            <View style={styles.ownerCard}>
                <FastImage
                    source={{ uri: getOptimizedAvatarUrl(repo.owner.avatar_url, 160) }}
                    style={styles.avatar}
                />
                <View style={styles.ownerInfo}>
                    <Text style={styles.repoTitle}>{repo.name}</Text>
                    <Text style={styles.ownerLogin}>by {repo.owner.login}</Text>
                </View>
            </View>

            <View style={styles.statsGrid}>
                <View style={styles.statItem}>
                    <Text style={styles.statValue}>{formatCompactNumber(repo.stargazers_count)}</Text>
                    <Text style={styles.statLabel}>{Strings.repoDetails.stats.stars}</Text>
                </View>
                <View style={styles.statItem}>
                    <Text style={styles.statValue}>{formatCompactNumber(repo.forks_count)}</Text>
                    <Text style={styles.statLabel}>{Strings.repoDetails.stats.forks}</Text>
                </View>
                <View style={styles.statItem}>
                    <Text style={styles.statValue}>{formatCompactNumber(repo.open_issues_count)}</Text>
                    <Text style={styles.statLabel}>{Strings.repoDetails.stats.issues}</Text>
                </View>
            </View>

            <View style={styles.section}>
                <Text style={styles.sectionTitle}>About</Text>
                <Text style={styles.descriptionText}>
                    {repo.description || Strings.repoDetails.noDescription}
                </Text>
            </View>

            <View style={styles.section}>
                <Text style={styles.sectionTitle}>Details</Text>
                <View style={styles.metaRow}>
                    <Text style={styles.metaLabel}>Language</Text>
                    <Text style={styles.metaValue}>{repo.language || Strings.repoDetails.meta.language}</Text>
                </View>
                <View style={styles.metaRow}>
                    <Text style={styles.metaLabel}>{Strings.repoDetails.meta.license}</Text>
                    <Text style={styles.metaValue}>{repo.license?.name || Strings.repoDetails.meta.noLicense}</Text>
                </View>
                <View style={[styles.metaRow, styles.metaRowLast]}>
                    <Text style={styles.metaLabel}>{Strings.repoDetails.meta.lastUpdated}</Text>
                    <Text style={styles.metaValue}>{formatUpdatedDate(repo.updated_at)}</Text>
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

            <TouchableOpacity activeOpacity={0.8} style={styles.ctaButton} onPress={handleOpenGitHub}>
                <Text style={styles.ctaButtonText}>{Strings.repoDetails.openInGithubButton}</Text>
            </TouchableOpacity>
        </ScrollView>
    );
};
