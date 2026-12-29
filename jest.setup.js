import { jest } from '@jest/globals';
jest.mock('react-native-mmkv', () => {
    const createMockStorage = () => {
        const storage = new Map();
        return {
            set: jest.fn((key, value) => storage.set(key, value)),
            getString: jest.fn((key) => {
                const val = storage.get(key);
                return typeof val === 'string' ? val : undefined;
            }),
            getNumber: jest.fn((key) => {
                const val = storage.get(key);
                return typeof val === 'number' ? val : undefined;
            }),
            getBoolean: jest.fn((key) => {
                const val = storage.get(key);
                return typeof val === 'boolean' ? val : undefined;
            }),
            contains: jest.fn((key) => storage.has(key)),
            delete: jest.fn((key) => storage.delete(key)),
            remove: jest.fn((key) => storage.delete(key)),
            getAllKeys: jest.fn(() => Array.from(storage.keys())),
            clearAll: jest.fn(() => storage.clear()),
        };
    };

    return {
        MMKV: jest.fn().mockImplementation(createMockStorage),
        createMMKV: jest.fn().mockImplementation(createMockStorage),
    };
});

// Базовий мок для SafeAreaContext, якщо він використовується в SearchScreen
jest.mock('react-native-safe-area-context', () => {
    const inset = { top: 0, right: 0, bottom: 0, left: 0 };
    return {
        SafeAreaProvider: ({ children }) => children,
        SafeAreaView: ({ children }) => children,
        useSafeAreaInsets: () => inset,
    };
});
