import { createMMKV } from 'react-native-mmkv';
import type { Persister, PersistedClient } from '@tanstack/react-query-persist-client';

export const storage = createMMKV({
    id: 'github-explorer-storage',
});

const CACHE_KEY = 'REACT_QUERY_OFFLINE_CACHE';

export const queryPersister: Persister = {
    persistClient: (client: PersistedClient) => {
        try {
            storage.set(CACHE_KEY, JSON.stringify(client));
        } catch (error) {
            console.warn('Failed to persist query cache:', error);
        }
    },
    restoreClient: () => {
        try {
            const cached = storage.getString(CACHE_KEY);
            return cached ? (JSON.parse(cached) as PersistedClient) : undefined;
        } catch (error) {
            console.warn('Failed to restore query cache:', error);
            return undefined;
        }
    },
    removeClient: () => {
        try {
            storage.remove(CACHE_KEY);
        } catch (error) {
            console.warn('Failed to remove query cache:', error);
        }
    },
};

export const getParsedStorageItem = <T>(
    key: string,
    fallback: T,
    validator?: (data: unknown) => data is T
): T => {
    try {
        const raw = storage.getString(key);
        if (!raw) return fallback;

        const parsed: unknown = JSON.parse(raw);
        if (validator && !validator(parsed)) {
            return fallback;
        }

        return parsed as T;
    } catch {
        return fallback;
    }
};

