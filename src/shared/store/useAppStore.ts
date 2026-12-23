import { create } from 'zustand';
import { storage, getParsedStorageItem } from 'src/shared/storage/mmkv';

export type ThemeMode = 'system' | 'light' | 'dark';

export interface FeatureFlags {
    enableInfiniteScroll: boolean;
    showRepoTopics: boolean;
    useCompactCardLayout: boolean;
}

interface AppState {
    themeMode: ThemeMode;
    setThemeMode: (theme: ThemeMode) => void;
    featureFlags: FeatureFlags;
    toggleFeatureFlag: (key: keyof FeatureFlags) => void;
}

const DEFAULT_FLAGS: FeatureFlags = {
    enableInfiniteScroll: true,
    showRepoTopics: true,
    useCompactCardLayout: false,
};


export const useAppStore = create<AppState>((set) => ({
    themeMode: (storage.getString('theme_mode') as ThemeMode) ?? 'system',
    setThemeMode: (mode: ThemeMode) =>
        set(() => {
            storage.set('theme_mode', mode);
            return { themeMode: mode };
        }),
    featureFlags: {
        ...DEFAULT_FLAGS,
        ...getParsedStorageItem<Partial<FeatureFlags>>('feature_flags', {}),
    },
    toggleFeatureFlag: (key) =>
        set((state) => {
            const updated = {
                ...state.featureFlags,
                [key]: !state.featureFlags[key],
            };
            storage.set('feature_flags', JSON.stringify(updated));
            return { featureFlags: updated };
        }),
}));