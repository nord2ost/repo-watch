const GITHUB_API_BASE_URL = 'https://api.github.com';

export const GithubEndpoints = {
    searchRepositories: (query: string, perPage: number, page: number): string =>
        `${GITHUB_API_BASE_URL}/search/repositories?q=${encodeURIComponent(
            query
        )}&per_page=${perPage}&page=${page}`,
} as const;
