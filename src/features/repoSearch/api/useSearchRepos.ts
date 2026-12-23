import { useInfiniteQuery } from '@tanstack/react-query';
import {
    SearchRepositoriesResponseSchema,
    SearchRepositoriesResponse,
} from './github.schema';

const PER_PAGE = 30;

class GithubApiError extends Error {
    status: number;
    constructor(message: string, status: number) {
        super(message);
        this.status = status;
    }
}

const fetchRepositories = async ({
    query,
    pageParam = 1,
}: {
    query: string;
    pageParam?: number;
}): Promise<SearchRepositoriesResponse> => {
    const trimmedQuery = query.trim();
    if (!trimmedQuery) {
        return { total_count: 0, incomplete_results: false, items: [] };
    }

    const url = `https://api.github.com/search/repositories?q=${encodeURIComponent(
        trimmedQuery
    )}&per_page=${PER_PAGE}&page=${pageParam}`;


    const response = await fetch(url, {
        headers: {
            Accept: 'application/vnd.github.v3+json',
        },
    });

    if (!response.ok) {
        if (response.status === 403 || response.status === 429) {
            throw new GithubApiError(
                'GitHub API rate limit exceeded. Please wait a minute and try again.',
                response.status
            );
        }
        throw new GithubApiError(
            `Failed to fetch repositories (Status: ${response.status})`,
            response.status
        );
    }

    const rawData = await response.json();
    // Валідуємо дані в рантаймі через Zod
    return SearchRepositoriesResponseSchema.parse(rawData);
};

export const useSearchRepos = (query: string) => {
    return useInfiniteQuery({
        queryKey: ['repositories', query.trim().toLowerCase()],
        queryFn: ({ pageParam }) => fetchRepositories({ query, pageParam }),
        initialPageParam: 1,
        getNextPageParam: (lastPage, allPages) => {
            const loadedCount = allPages.reduce((acc, page) => acc + page.items.length, 0);
            if (loadedCount < lastPage.total_count && loadedCount < 1000) {
                return allPages.length + 1;
            }
            return undefined;
        },
        enabled: query.trim().length > 0,
        staleTime: 1000 * 60 * 5,
        retry: (failureCount, error) => {
            if (error instanceof GithubApiError && (error.status === 403 || error.status === 429)) {
                return false;
            }
            return failureCount < 2;
        },
    });
};
