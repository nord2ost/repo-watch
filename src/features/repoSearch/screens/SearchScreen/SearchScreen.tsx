import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    ActivityIndicator,
} from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { SafeAreaView } from 'react-native-safe-area-context';
import { RootStackParamList } from 'src/navigation/types';
import { useSearchRepos } from 'src/features/repoSearch/api/useSearchRepos';
import { Repository } from 'src/features/repoSearch/api/github.schema';
import { useAppStore } from 'src/shared/store/useAppStore';
import { useSearchStore } from 'src/features/repoSearch/store/useSearchStore'
import { RepoCard } from 'src/features/repoSearch/components/RepoCard';
import { RepoSkeletonList } from 'src/features/repoSearch/components/RepoSkeleton';
import { createSearchScreenStyles } from './SearchScreen.styles';
import { useAppTheme } from 'src/shared/theme/useAppTheme';
import { FeatureFlagsModal } from 'src/shared/components/FeatureFlagsModal';


type Props = NativeStackScreenProps<RootStackParamList, 'Search'>;

export const SearchScreen: React.FC<Props> = ({ navigation }) => {
    const { theme, themeLabel, toggleTheme } = useAppTheme();

    const featureFlags = useAppStore((s) => s.featureFlags);

    const recentSearches = useSearchStore((s) => s.recentSearches);
    const addRecentSearch = useSearchStore((s) => s.addRecentSearch);
    const removeRecentSearch = useSearchStore((s) => s.removeRecentSearch);
    const styles = useMemo(() => createSearchScreenStyles(theme), [theme]);

    const [inputValue, setInputValue] = useState('react-native');
    const [debouncedQuery, setDebouncedQuery] = useState('react-native');
    const [isDevMenuOpen, setIsDevMenuOpen] = useState(false);

    // debounce is needed here 
    // because GitHub has rate limit set to 500ms
    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedQuery(inputValue);
            if (inputValue.trim().length > 2) {
                addRecentSearch(inputValue);
            }
        }, 500);

        return () => clearTimeout(timer);
    }, [inputValue, addRecentSearch]);

    const {
        data,
        isLoading,
        isError,
        error,
        refetch,
        fetchNextPage,
        hasNextPage,
        isFetchingNextPage,
    } = useSearchRepos(debouncedQuery);

    const repositories = useMemo(
        () => data?.pages.flatMap((page) => page.items) ?? [],
        [data]
    );

    const handleSelectRepo = useCallback(
        (repo: Repository) => {
            navigation.navigate('RepoDetails', { repo });
        },
        [navigation]
    );

    const handleLoadMore = useCallback(() => {
        if (featureFlags.enableInfiniteScroll && hasNextPage && !isFetchingNextPage) {
            fetchNextPage();
        }
    }, [featureFlags.enableInfiniteScroll, hasNextPage, isFetchingNextPage, fetchNextPage]);

    const renderItem = useCallback(
        ({ item }: { item: Repository }) => (
            <RepoCard
                repo={item}
                theme={theme}
                isCompact={featureFlags.useCompactCardLayout}
                onPress={handleSelectRepo}
            />
        ),
        [theme, featureFlags.useCompactCardLayout, handleSelectRepo]
    );

    const keyExtractor = useCallback((item: Repository) => item.id.toString(), []);

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <View style={styles.topBar}>
                <View style={styles.headerRow}>
                    <Text style={styles.headerTitle}>GitHub Explorer</Text>
                    <View style={styles.headerActions}>
                        <TouchableOpacity style={styles.iconButton} onPress={toggleTheme}>
                            <Text style={styles.iconButtonText}>{themeLabel}</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.iconButton} onPress={() => setIsDevMenuOpen(true)}>
                            <Text style={styles.iconButtonText}>🚩 Flags</Text>
                        </TouchableOpacity>
                    </View>
                </View>

                <View style={styles.searchInputContainer}>
                    <TextInput
                        value={inputValue}
                        onChangeText={setInputValue}
                        placeholder="Search repositories..."
                        placeholderTextColor={theme.textSecondary}
                        style={styles.searchInput}
                        autoCapitalize="none"
                        autoCorrect={false}
                    />
                    {inputValue.length > 0 ? (
                        <TouchableOpacity style={styles.clearButton} onPress={() => setInputValue('')}>
                            <Text style={styles.clearText}>✕</Text>
                        </TouchableOpacity>
                    ) : null}
                </View>

                {recentSearches.length > 0 ? (
                    <View style={styles.chipsRow}>
                        {recentSearches.map((term) => (
                            <View key={term} style={styles.chip}>
                                <TouchableOpacity
                                    onPress={() => {
                                        setInputValue(term);
                                        setDebouncedQuery(term);
                                    }}
                                >
                                    <Text style={styles.chipText}>{term}</Text>
                                </TouchableOpacity>

                                <TouchableOpacity
                                    onPress={() => removeRecentSearch(term)}
                                    hitSlop={{ top: 8, bottom: 8, left: 6, right: 8 }}
                                >
                                    <Text style={styles.chipCloseText}>✕</Text>
                                </TouchableOpacity>
                            </View>
                        ))}
                    </View>
                ) : null}
            </View>

            {isLoading ? (
                <RepoSkeletonList theme={theme} />
            ) : isError ? (
                <View style={styles.centerState}>
                    <Text style={styles.stateTitle}>Something went wrong</Text>
                    <Text style={styles.stateSubtitle}>
                        {error instanceof Error ? error.message : 'Unable to load repositories'}
                    </Text>
                    <TouchableOpacity style={styles.retryButton} onPress={() => refetch()}>
                        <Text style={styles.retryButtonText}>Try Again</Text>
                    </TouchableOpacity>
                </View>
            ) : repositories.length === 0 ? (
                <View style={styles.centerState}>
                    <Text style={styles.stateTitle}>
                        {debouncedQuery.trim() ? 'No repositories found' : 'Start typing to search'}
                    </Text>
                    <Text style={styles.stateSubtitle}>
                        {debouncedQuery.trim()
                            ? `We couldn't find anything matching "${debouncedQuery}"`
                            : 'Try searching for "react-native", "zustand", or "flash-list"'}
                    </Text>
                </View>
            ) : (
                <FlashList
                    data={repositories}
                    renderItem={renderItem}
                    keyExtractor={keyExtractor}
                    contentContainerStyle={styles.listContent}
                    onEndReached={handleLoadMore}
                    onEndReachedThreshold={0.5}
                    ListFooterComponent={
                        isFetchingNextPage ? (
                            <View style={styles.footerLoader}>
                                <ActivityIndicator color={theme.accent} />
                            </View>
                        ) : null
                    }
                />
            )}
            <FeatureFlagsModal visible={isDevMenuOpen} onClose={() => setIsDevMenuOpen(false)} />
        </SafeAreaView>
    );
};
