import { useColorScheme } from 'react-native';
import { useAppStore, ThemeMode } from 'src/shared/store/useAppStore';
import { lightColors, darkColors, AppTheme } from './colors';
import { Strings } from '../constants/strings';

const THEME_LABELS: Record<ThemeMode, string> = {
    system: Strings.theme.auto,
    light: Strings.theme.light,
    dark: Strings.theme.dark,
};

export const useAppTheme = (): {
    theme: AppTheme;
    isDark: boolean;
    themeLabel: string;
    toggleTheme: () => void;
} => {
    const systemScheme = useColorScheme();
    const themeMode = useAppStore((s) => s.themeMode);
    const setThemeMode = useAppStore((s) => s.setThemeMode);

    const isDark =
        themeMode === 'system' ? systemScheme === 'dark' : themeMode === 'dark';

    const theme = isDark ? darkColors : lightColors;

    const toggleTheme = () => {
        const nextOrder: Record<ThemeMode, ThemeMode> = {
            system: isDark ? 'light' : 'dark',
            light: 'dark',
            dark: 'system',
        };
        setThemeMode(nextOrder[themeMode]);
    };

    return {
        theme,
        isDark,
        themeLabel: THEME_LABELS[themeMode],
        toggleTheme,
    };
};