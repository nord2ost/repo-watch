import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { View, ActivityIndicator } from 'react-native';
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

    const featureFlags = useAppStore((s) => s.featureFlags);
    const addRecentSearch = useSearchStore((s) => s.addRecentSearch);

    const [inputValue, setInputValue] = useState('react-native');
    const [debouncedQuery, setDebouncedQuery] = useState('react-native');
    const [isDevMenuOpen, setIsDevMenuOpen] = useState(false);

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

    const handleSelectChip = useCallback((term: string) => {
        setInputValue(term);
        setDebouncedQuery(term);
    }, []);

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

    const renderContent = () => {
        if (isLoading) {
            return <RepoSkeletonList theme={theme} />;
        }

        if (isError) {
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