import { useInfiniteQuery } from '@tanstack/react-query';
import {
    SearchRepositoriesResponseSchema,
    SearchRepositoriesResponse,
} from './github.schema';
import { Strings } from 'src/shared/constants/strings';
import { GithubEndpoints } from './endpoints';

const PER_PAGE = 30;

class GithubApiError extends Error {
    status: number;
    constructor(message: string, status: number) {
        super(message);
        this.status = status;
    }
}

const REQUEST_TIMEOUT_MS = 8000;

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

    const url = GithubEndpoints.searchRepositories(trimmedQuery, PER_PAGE, pageParam);
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

    try {
        const response = await fetch(url, {
            headers: {
                Accept: 'application/vnd.github.v3+json',
            },
            signal: controller.signal,
        });

        if (!response.ok) {
            if (response.status === 403 || response.status === 429) {
                throw new GithubApiError(Strings.apiErrors.rateLimit, response.status);
            }
            throw new GithubApiError(
                Strings.apiErrors.fetchFailed(response.status),
                response.status
            );
        }

        const rawData = await response.json();
        return SearchRepositoriesResponseSchema.parse(rawData);
    } catch (error) {
        if (error instanceof Error && error.name === 'AbortError') {
            throw new GithubApiError(Strings.apiErrors.timeout, 408);
        }
        throw error;
    } finally {
        clearTimeout(timeoutId);
    }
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
