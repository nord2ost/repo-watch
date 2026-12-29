export const Strings = {
    app: {
        title: 'GitHub Explorer',
    },
    theme: {
        auto: '🌓 Auto',
        light: '☀️ Light',
        dark: '🌙 Dark',
    },
    search: {
        placeholder: 'Search repositories...',
        flagsButton: '🚩 Flags',
        clearSymbol: '✕',
        emptyTitle: 'Start typing to search',
        emptySubtitle: 'Try searching for "react-native", "zustand", or "flash-list"',
        noResultsTitle: 'No repositories found',
        noResultsSubtitle: (query: string) => `We couldn't find anything matching "${query}"`,
        errorTitle: 'Something went wrong',
        errorFallback: 'Unable to load repositories',
        retryButton: 'Try Again',
    },
    repoCard: {
        updatedPrefix: 'Updated',
        starSymbol: '★',
    },
    repoDetails: {
        backTitle: 'Search',
        byPrefix: 'by',
        stats: {
            stars: 'Stars',
            forks: 'Forks',
            issues: 'Issues',
        },
        sections: {
            about: 'About',
            details: 'Details',
            topics: 'Topics',
        },
        noDescription: 'No description provided for this repository.',
        meta: {
            language: 'Language',
            notSpecified: 'Not specified',
            license: 'License',
            noLicense: 'None',
            lastUpdated: 'Last Updated',
        },
        openInGithubButton: 'Open in GitHub',
    },
    featureFlags: {
        modalTitle: 'Feature Flags (Local Overrides)',
        doneButton: 'Done',
        labels: {
            enableInfiniteScroll: 'Infinite Scroll Pagination',
            showRepoTopics: 'Show Repository Topics',
            useCompactCardLayout: 'Compact Card Layout (A/B)',
        },
    },
    apiErrors: {
        rateLimit: 'GitHub API rate limit exceeded. Please wait a minute and try again.',
        fetchFailed: (status: number) => `Failed to fetch repositories (Status: ${status})`,
        timeout: "Request timed out. Please check your connection."
    },
    common: { retry: 'Retry' }
} as const;
