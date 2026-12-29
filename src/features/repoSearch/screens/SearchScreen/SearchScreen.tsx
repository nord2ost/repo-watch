import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { View, ActivityIndicator, Text, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FlashList } from '@shopify/flash-list';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from 'src/navigation/types';
import { useSearchRepos } from 'src/features/repoSearch/api/useSearchRepos';
import { Repository } from 'src/features/repoSearch/api/github.schema';
import { useAppStore } from 'src/shared/store/useAppStore';
import { useSearchStore } from 'src/features/repoSearch/store/useSearchStore';
import { useAppTheme } from 'src/shared/theme/useAppTheme';
import { RepoCard } from 'src/features/repoSearch/components/RepoCard';
import { createRepoCardStyles } from 'src/features/repoSearch/components/Repocard/RepoCard.styles';
import { RepoSkeletonList } from 'src/features/repoSearch/components/RepoSkeleton';
import { SearchHeader } from 'src/features/repoSearch/components/SearchHeader';
import { ErrorState } from 'src/shared/components/ErrorState';
import { EmptyState } from 'src/shared/components/EmptyState';
import { FeatureFlagsModal } from 'src/shared/components/FeatureFlagsModal';
import { createSearchScreenStyles } from './SearchScreen.styles';
import { Strings } from 'src/shared/constants/strings';

type Props = NativeStackScreenProps<RootStackParamList, 'Search'>;

export const SearchScreen: React.FC<Props> = ({ navigation }) => {
    const { theme } = useAppTheme();
    const styles = useMemo(() => createSearchScreenStyles(theme), [theme]);
    const cardStyles = useMemo(() => createRepoCardStyles(theme), [theme]);

    const featureFlags = useAppStore((s) => s.featureFlags);
    const addRecentSearch = useSearchStore((s) => s.addRecentSearch);

    const [inputValue, setInputValue] = useState('react-native');
    const [debouncedQuery, setDebouncedQuery] = useState('react-native');
    const [isDevMenuOpen, setIsDevMenuOpen] = useState(false);
    const skipNextDebounceRef = useRef(false);

    useEffect(() => {
        if (skipNextDebounceRef.current) {
            skipNextDebounceRef.current = false;
            return;
        }

        const timer = setTimeout(() => {
            const trimmed = inputValue.trim();
            setDebouncedQuery(trimmed);
            if (trimmed.length > 2) {
                addRecentSearch(trimmed);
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
        isFetchNextPageError,
    } = useSearchRepos(debouncedQuery);

    const repositories = useMemo(() => {
        if (!data?.pages) return [];
        const uniqueMap = new Map<number, Repository>();
        for (const page of data.pages) {
            for (const item of page.items) {
                if (!uniqueMap.has(item.id)) {
                    uniqueMap.set(item.id, item);
                }
            }
        }
        return Array.from(uniqueMap.values());
    }, [data]);

    const handleSelectRepo = useCallback(
        (repo: Repository) => {
            navigation.navigate('RepoDetails', { repo });
        },
        [navigation]
    );

    const handleSelectChip = useCallback(
        (term: string) => {
            const trimmed = term.trim();
            skipNextDebounceRef.current = true;
            setInputValue(trimmed);
            setDebouncedQuery(trimmed);
            if (trimmed.length > 2) {
                addRecentSearch(trimmed);
            }
        },
        [addRecentSearch]
    );

    const handleLoadMore = useCallback(() => {
        if (
            featureFlags.enableInfiniteScroll &&
            hasNextPage &&
            !isFetchingNextPage &&
            !isFetchNextPageError
        ) {
            fetchNextPage();
        }
    }, [
        featureFlags.enableInfiniteScroll,
        hasNextPage,
        isFetchingNextPage,
        isFetchNextPageError,
        fetchNextPage,
    ]);

    const renderItem = useCallback(
        ({ item }: { item: Repository }) => (
            <RepoCard
                repo={item}
                theme={theme}
                styles={cardStyles}
                isCompact={featureFlags.useCompactCardLayout}
                onPress={handleSelectRepo}
            />
        ),
        [theme, cardStyles, featureFlags.useCompactCardLayout, handleSelectRepo]
    );

    const keyExtractor = useCallback((item: Repository) => item.id.toString(), []);

    const getItemType = useCallback(
        () => (featureFlags.useCompactCardLayout ? 'compact' : 'regular'),
        [featureFlags.useCompactCardLayout]
    );

    const renderFooter = () => {
        if (isFetchingNextPage) {
            return (
                <View style={styles.footerLoader}>
                    <ActivityIndicator color={theme.accent} />
                </View>
            );
        }

        if (isFetchNextPageError) {
            return (
                <View style={styles.footerLoader}>
                    <Text style={{ color: theme.textSecondary, marginBottom: 8 }}>
                        {error instanceof Error ? error.message : Strings.search.errorFallback}
                    </Text>
                    <Pressable onPress={() => fetchNextPage()}>
                        <Text style={{ color: theme.accent, fontWeight: '600' }}>Retry</Text>
                    </Pressable>
                </View>
            );
        }

        return null;
    };

    const renderContent = () => {
        if (isLoading) {
            return <RepoSkeletonList theme={theme} />;
        }

        if (isError && repositories.length === 0) {
            return (
                <ErrorState
                    message={error instanceof Error ? error.message : Strings.search.errorFallback}
                    onRetry={() => refetch()}
                />
            );
        }

        if (repositories.length === 0) {
            const hasQuery = debouncedQuery.trim().length > 0;
            return (
                <EmptyState
                    title={hasQuery ? Strings.search.noResultsTitle : Strings.search.emptyTitle}
                    subtitle={
                        hasQuery
                            ? Strings.search.noResultsSubtitle(debouncedQuery)
                            : Strings.search.emptySubtitle
                    }
                />
            );
        }

        return (
            <FlashList
                data={repositories}
                renderItem={renderItem}
                keyExtractor={keyExtractor}
                getItemType={getItemType}
                contentContainerStyle={styles.listContent}
                onEndReached={handleLoadMore}
                onEndReachedThreshold={0.5}
                ListFooterComponent={renderFooter()}
            />
        );
    };

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <SearchHeader
                inputValue={inputValue}
                onChangeText={setInputValue}
                onSelectChip={handleSelectChip}
                onOpenDevMenu={() => setIsDevMenuOpen(true)}
            />
            {renderContent()}
            <FeatureFlagsModal
                visible={isDevMenuOpen}
                onClose={() => setIsDevMenuOpen(false)}
            />
        </SafeAreaView>
    );
};
