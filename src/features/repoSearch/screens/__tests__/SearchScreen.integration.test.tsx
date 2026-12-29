import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react-native';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { SearchScreen } from '../SearchScreen';
import { Strings } from 'src/shared/constants/strings';

jest.mock('@shopify/flash-list', () => {
    const { FlatList } = require('react-native');
    return {
        FlashList: (props: any) => <FlatList {...props} />,
    };
});

jest.mock('react-native-fast-image', () => {
    const { Image } = require('react-native');
    const FastImage = (props: any) => <Image {...props} />;
    FastImage.priority = { normal: 'normal' };
    FastImage.cacheControl = { immutable: 'immutable' };
    return FastImage;
});

const createMockRepo = (id: number, name: string, stars = 1500) => ({
    id,
    name,
    full_name: `facebook/${name}`,
    description: `Description for ${name}`,
    html_url: `https://github.com{name}`,
    stargazers_count: stars,
    forks_count: 200,
    open_issues_count: 10,
    language: 'TypeScript',
    updated_at: '2026-12-01T10:00:00Z',
    topics: ['react-native'],
    owner: {
        login: 'facebook',
        avatar_url: 'https://githubusercontent.com',
        html_url: 'https://github.com',
    },
    license: { name: 'MIT' },
});

const createTestQueryClient = () =>
    new QueryClient({
        defaultOptions: {
            queries: {
                retry: false,
                gcTime: 0,
            },
        },
    });

describe('SearchScreen Integration', () => {
    const mockNavigate = jest.fn();
    const mockNavigation = { navigate: mockNavigate } as any;
    const mockRoute = { key: 'Search', name: 'Search' } as any;

    beforeEach(() => {
        jest.clearAllMocks();
        global.fetch = jest.fn();
    });

    const renderScreen = () => {
        const queryClient = createTestQueryClient();
        return render(
            <QueryClientProvider client={queryClient}>
                <SearchScreen navigation={mockNavigation} route={mockRoute} />
            </QueryClientProvider>
        );
    };

    it('renders initial search results with pre-formatted data and navigates on press', async () => {
        (global.fetch as jest.Mock).mockResolvedValueOnce({
            ok: true,
            json: async () => ({
                total_count: 1,
                incomplete_results: false,
                items: [createMockRepo(1, 'react-native', 120500)],
            }),
        });

        renderScreen();

        await waitFor(() => {
            expect(screen.getByText('facebook/react-native')).toBeTruthy();
        });

        expect(screen.getByText('120.5k')).toBeTruthy();
        expect(screen.getByText('Updated Dec 1, 2026')).toBeTruthy();

        fireEvent.press(screen.getByText('facebook/react-native'));
        expect(mockNavigate).toHaveBeenCalledWith('RepoDetails', {
            repo: expect.objectContaining({ id: 1, full_name: 'facebook/react-native' }),
        });
    });

    it('deduplicates repositories across paginated responses', async () => {
        (global.fetch as jest.Mock)
            .mockResolvedValueOnce({
                ok: true,
                json: async () => ({
                    total_count: 150,
                    incomplete_results: false,
                    items: [createMockRepo(1, 'repo-one'), createMockRepo(2, 'repo-two')],
                }),
            })
            .mockResolvedValueOnce({
                ok: true,
                json: async () => ({
                    total_count: 150,
                    incomplete_results: false,
                    items: [createMockRepo(2, 'repo-two'), createMockRepo(3, 'repo-three')],
                }),
            });

        renderScreen();

        await waitFor(() => {
            expect(screen.getByText('facebook/repo-one')).toBeTruthy();
        });

        const list = screen.getByTestId('search-flash-list');
        fireEvent(list, 'onEndReached');

        await waitFor(() => {
            expect(screen.getByText('facebook/repo-three')).toBeTruthy();
        });

        expect(screen.getAllByText('facebook/repo-two')).toHaveLength(1);
    });

    it('keeps loaded items visible and shows footer Retry when next page fails', async () => {
        (global.fetch as jest.Mock)
            .mockResolvedValueOnce({
                ok: true,
                json: async () => ({
                    total_count: 150,
                    incomplete_results: false,
                    items: [createMockRepo(1, 'stable-repo')],
                }),
            })
            .mockResolvedValueOnce({
                ok: false,
                status: 403,
            });

        renderScreen();

        await waitFor(() => {
            expect(screen.getByText('facebook/stable-repo')).toBeTruthy();
        });

        const list = screen.getByTestId('search-flash-list');
        fireEvent(list, 'onEndReached');

        await waitFor(() => {
            expect(screen.getByText('facebook/stable-repo')).toBeTruthy();
            expect(screen.getByText(Strings.apiErrors.rateLimit)).toBeTruthy();
            expect(screen.getByText(Strings.common.retry)).toBeTruthy();
        });
    });
});
