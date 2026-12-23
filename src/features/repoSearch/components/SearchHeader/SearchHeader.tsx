import React, { memo, useMemo } from 'react';
import { View, Text, TextInput, TouchableOpacity } from 'react-native';
import { useAppTheme } from 'src/shared/theme/useAppTheme';
import { useSearchStore } from 'src/features/repoSearch/store/useSearchStore';
import { createSearchHeaderStyles } from './SearchHeader.styles';
import { Strings } from 'src/shared/constants/strings';

interface SearchHeaderProps {
    inputValue: string;
    onChangeText: (text: string) => void;
    onSelectChip: (term: string) => void;
    onOpenDevMenu: () => void;
}

export const SearchHeader = memo<SearchHeaderProps>(
    ({ inputValue, onChangeText, onSelectChip, onOpenDevMenu }) => {
        const { theme, themeLabel, toggleTheme } = useAppTheme();
        const styles = useMemo(() => createSearchHeaderStyles(theme), [theme]);

        const recentSearches = useSearchStore((s) => s.recentSearches);
        const removeRecentSearch = useSearchStore((s) => s.removeRecentSearch);

        return (
            <View style={styles.topBar}>
                <View style={styles.headerRow}>
                    <Text style={styles.headerTitle}>{Strings.app.title}</Text>
                    <View style={styles.headerActions}>
                        <TouchableOpacity style={styles.iconButton} onPress={toggleTheme}>
                            <Text style={styles.iconButtonText}>{themeLabel}</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.iconButton} onPress={onOpenDevMenu}>
                            <Text style={styles.iconButtonText}>{Strings.search.flagsButton}</Text>
                        </TouchableOpacity>
                    </View>
                </View>

                <View style={styles.searchInputContainer}>
                    <TextInput
                        value={inputValue}
                        onChangeText={onChangeText}
                        placeholder={Strings.search.placeholder}
                        placeholderTextColor={theme.textSecondary}
                        style={styles.searchInput}
                        autoCapitalize="none"
                        autoCorrect={false}
                    />
                    {inputValue.length > 0 ? (
                        <TouchableOpacity style={styles.clearButton} onPress={() => onChangeText('')}>
                            <Text style={styles.clearText}>{Strings.search.clearSymbol}</Text>
                        </TouchableOpacity>
                    ) : null}
                </View>

                {recentSearches.length > 0 ? (
                    <View style={styles.chipsRow}>
                        {recentSearches.map((term) => (
                            <View key={term} style={styles.chip}>
                                <TouchableOpacity onPress={() => onSelectChip(term)}>
                                    <Text style={styles.chipText}>{term}</Text>
                                </TouchableOpacity>
                                <TouchableOpacity
                                    onPress={() => removeRecentSearch(term)}
                                    hitSlop={{ top: 8, bottom: 8, left: 6, right: 8 }}
                                >
                                    <Text style={styles.chipCloseText}>{Strings.search.clearSymbol}</Text>
                                </TouchableOpacity>
                            </View>
                        ))}
                    </View>
                ) : null}
            </View>
        );
    }
);
