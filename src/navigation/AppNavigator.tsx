import React from 'react';
import { NavigationContainer, DefaultTheme, DarkTheme as NavDarkTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { RootStackParamList } from './types';
import { SearchScreen } from 'src/features/repoSearch/screens/SearchScreen';
import { RepoDetailsScreen } from 'src/features/repoSearch/screens/RepoDetailsScreen';
import { useAppTheme } from 'src/shared/theme/useAppTheme';

const Stack = createNativeStackNavigator<RootStackParamList>();

export const AppNavigator = () => {
    const { theme, isDark } = useAppTheme();

    const navTheme = {
        ...(isDark ? NavDarkTheme : DefaultTheme),
        colors: {
            ...(isDark ? NavDarkTheme.colors : DefaultTheme.colors),
            background: theme.background,
            card: theme.surface,
            text: theme.textPrimary,
            border: theme.border,
        },
    };

    return (
        <NavigationContainer theme={navTheme}>
            <Stack.Navigator screenOptions={{
                statusBarStyle: isDark ? 'light' : 'dark',
            }}>
                <Stack.Screen
                    name="Search"
                    component={SearchScreen}
                    options={{ headerShown: false }}
                />
                <Stack.Screen
                    name="RepoDetails"
                    component={RepoDetailsScreen}
                    options={({ route }) => ({
                        title: route.params.repo.name,
                        headerBackTitle: 'Search',
                    })}
                />
            </Stack.Navigator>
        </NavigationContainer>
    );
};
