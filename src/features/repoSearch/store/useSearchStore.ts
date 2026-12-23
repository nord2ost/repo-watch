import { create } from 'zustand';
import { storage, getParsedStorageItem } from 'src/shared/storage/mmkv';

interface SearchState {
    recentSearches: string[];
    addRecentSearch: (query: string) => void;
    removeRecentSearch: (query: string) => void
}

const DEFAULT_SEARCHES = ['react-native', 'tanstack'];

const isStringArray = (data: unknown): data is string[] =>
    Array.isArray(data) && data.every((item) => typeof item === 'string');


export const useSearchStore = create<SearchState>((set) => ({
    recentSearches: getParsedStorageItem<string[]>(
        'recent_searches',
        DEFAULT_SEARCHES,
        isStringArray
    ),
    addRecentSearch: (query) =>
        set((state) => {
            const clean = query.trim();
            if (!clean) return state;
            const updated = [clean, ...state.recentSearches.filter((q) => q !== clean)].slice(0, 5);
            storage.set('recent_searches', JSON.stringify(updated));
            return { recentSearches: updated };
        }),
    removeRecentSearch: (query) =>
        set((state) => {
            const updated = state.recentSearches.filter((q) => q !== query);
            storage.set('recent_searches', JSON.stringify(updated));
            return { recentSearches: updated };
        }),
}));