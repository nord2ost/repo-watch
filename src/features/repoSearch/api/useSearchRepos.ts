import { useInfiniteQuery } from '@tanstack/react-query';
import { z } from 'zod';
import {
    SearchRepositoriesResponseSchema,
    SearchRepositoriesResponse,
} from './github.schema';
import { Strings } from 'src/shared/constants/strings';
import { GithubEndpoints } from './endpoints';

const PER_PAGE = 100;
const REQUEST_TIMEOUT_MS = 8000;

export class GithubApiError extends Error {
    status: number;
    constructor(message: string, status: number) {
        super(message);
        this.status = status;
    }
}

// Віддає керування UI-потоку на один кадр, щоб не фрізити анімацію скролу під час парсингу
const yieldToMainThread = () =>
    new Promise<void>((resolve) => {
        requestAnimationFrame(() => resolve());
    });

const fetchRepositories = async ({
    query,
    pageParam = 1,
    externalSignal,
}: {
    query: string;
    pageParam?: number;
    externalSignal?: AbortSignal;
}): Promise<SearchRepositoriesResponse> => {
    const trimmedQuery = query.trim();
    if (!trimmedQuery) {
        return { total_count: 0, incomplete_results: false, items: [] };
    }

    const url = GithubEndpoints.searchRepositories(trimmedQuery, PER_PAGE, pageParam);
    const timeoutController = new AbortController();
    const timeoutId = setTimeout(() => timeoutController.abort(), REQUEST_TIMEOUT_MS);

    const onExternalAbort = () => timeoutController.abort();
    externalSignal?.addEventListener('abort', onExternalAbort);

    try {
        const response = await fetch(url, {
            headers: {
                Accept: 'application/vnd.github.v3+json',
            },
            signal: timeoutController.signal,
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
        await yieldToMainThread();

        return SearchRepositoriesResponseSchema.parse(rawData);
    } catch (error) {
        if (error instanceof Error && error.name === 'AbortError') {
            if (externalSignal?.aborted) {
                throw error;
            }
            throw new GithubApiError(Strings.apiErrors.timeout, 408);
        }
        if (error instanceof z.ZodError) {
            throw new GithubApiError('Invalid response format from GitHub API', 502);
        }
        throw error;
    } finally {
        clearTimeout(timeoutId);
        externalSignal?.removeEventListener('abort', onExternalAbort);
    }
};

export const useSearchRepos = (query: string) => {
    const normalizedQuery = query.trim().toLowerCase();

    return useInfiniteQuery({
        queryKey: ['repositories', normalizedQuery],
        queryFn: ({ pageParam, signal }) =>
            fetchRepositories({
                query: normalizedQuery,
                pageParam,
                externalSignal: signal,
            }),
        initialPageParam: 1,
        getNextPageParam: (lastPage, allPages) => {
            const loadedCount = allPages.reduce((acc, page) => acc + page.items.length, 0);
            if (loadedCount < lastPage.total_count && loadedCount < 1000) {
                return allPages.length + 1;
            }
            return undefined;
        },
        enabled: normalizedQuery.length > 0,
        staleTime: 1000 * 60 * 5,
        retry: (failureCount, error) => {
            if (error instanceof GithubApiError && (error.status === 403 || error.status === 429)) {
                return false;
            }
            return failureCount < 2;
        },
    });
};
