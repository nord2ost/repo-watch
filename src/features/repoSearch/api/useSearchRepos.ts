import { useInfiniteQuery } from '@tanstack/react-query';
import { z } from 'zod';
import {
    SearchRepositoriesResponseSchema,
    SearchRepositoriesResponse,
} from './github.schema';
import { Strings } from 'src/shared/constants/strings';
import { GithubEndpoints } from './endpoints';

// 100 items per page stresses FlashList + DTO mapping performance
const PER_PAGE = 100;
const REQUEST_TIMEOUT_MS = 8000;
const NON_RETRYABLE_STATUSES = new Set([0, 403, 422, 429]);
const BOOLEAN_OPERATORS_REGEX = /\b(AND|OR|NOT)\b/;

export class GithubApiError extends Error {
    status: number;
    constructor(message: string, status: number) {
        super(message);
        this.status = status;
    }
}

const yieldMacrotask = () =>
    new Promise<void>((resolve) => {
        setTimeout(resolve, 0);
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

        await yieldMacrotask();
        if (externalSignal?.aborted) {
            const abortError = new Error('Aborted');
            abortError.name = 'AbortError';
            throw abortError;
        }

        return SearchRepositoriesResponseSchema.parse(rawData);
    } catch (error) {
        if (error instanceof Error && error.name === 'AbortError') {
            if (externalSignal?.aborted) {
                throw error;
            }
            throw new GithubApiError(Strings.apiErrors.timeout, 408);
        }
        if (error instanceof z.ZodError) {
            throw new GithubApiError('Invalid response format from GitHub API', 0);
        }
        throw error;
    } finally {
        clearTimeout(timeoutId);
        externalSignal?.removeEventListener('abort', onExternalAbort);
    }
};

export const useSearchRepos = (query: string) => {
    const trimmedQuery = query.trim();
    const cacheKeyQuery = BOOLEAN_OPERATORS_REGEX.test(trimmedQuery)
        ? trimmedQuery
        : trimmedQuery.toLowerCase();

    return useInfiniteQuery({
        queryKey: ['repositories', cacheKeyQuery],
        queryFn: ({ pageParam, signal }) =>
            fetchRepositories({
                query: trimmedQuery,
                pageParam,
                externalSignal: signal,
            }),
        initialPageParam: 1,
        getNextPageParam: (lastPage, allPages) => {
            if (lastPage.items.length === 0) {
                return undefined;
            }
            const requestedCount = allPages.length * PER_PAGE;
            const maxAvailable = Math.min(lastPage.total_count, 1000);
            return requestedCount < maxAvailable ? allPages.length + 1 : undefined;
        },
        enabled: trimmedQuery.length > 0,
        staleTime: 1000 * 60 * 5,
        retry: (failureCount, error) => {
            if (error instanceof GithubApiError && NON_RETRYABLE_STATUSES.has(error.status)) {
                return false;
            }
            return failureCount < 2;
        },
    });
};
