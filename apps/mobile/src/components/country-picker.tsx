import { useMemo, useState } from 'react';
import { SymbolView } from 'expo-symbols';
import { FlatList, Modal, Pressable, StyleSheet, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { EU_COUNTRIES, getCountryName } from '@vat-check/shared';

import { PressableScale } from '@/components/pressable-scale';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type CountryPickerProps = {
  closeLabel: string;
  onSelect: (countryCode: string) => void;
  searchPlaceholder?: string;
  selectedCountryCode: string;
  title: string;
};

function getFlagEmoji(countryCode: string) {
  const normalizedCode = countryCode === 'EL' ? 'GR' : countryCode === 'XI' ? 'GB' : countryCode;

  if (!/^[A-Z]{2}$/.test(normalizedCode)) {
    return '🏳️';
  }

  return String.fromCodePoint(...normalizedCode.split('').map((char) => 127397 + char.charCodeAt(0)));
}

export function CountryPicker({
  closeLabel,
  onSelect,
  searchPlaceholder = 'Search',
  selectedCountryCode,
  title,
}: CountryPickerProps) {
  const theme = useTheme();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      return EU_COUNTRIES;
    }
    return EU_COUNTRIES.filter(
      (item) => item.name.toLowerCase().includes(q) || item.code.toLowerCase().includes(q),
    );
  }, [query]);

  function close() {
    setOpen(false);
    setQuery('');
  }

  return (
    <>
      <PressableScale
        accessibilityRole="button"
        onPress={() => setOpen(true)}
        scaleTo={0.98}
        style={[styles.trigger, { backgroundColor: theme.backgroundSelected, borderColor: theme.borderStrong }]}>
        <View style={styles.triggerCopy}>
          <ThemedText style={styles.flagText}>{getFlagEmoji(selectedCountryCode)}</ThemedText>
          <View style={styles.triggerLabelRow}>
            <ThemedText type="smallBold">{selectedCountryCode}</ThemedText>
            <ThemedText themeColor="textSecondary" numberOfLines={1}>
              {getCountryName(selectedCountryCode)}
            </ThemedText>
          </View>
        </View>
        <SymbolView
          name="chevron.up.chevron.down"
          size={16}
          weight="medium"
          tintColor={theme.textSecondary}
          fallback={<ThemedText themeColor="textSecondary">⌄</ThemedText>}
        />
      </PressableScale>

      <Modal animationType="slide" presentationStyle="pageSheet" visible={open} onRequestClose={close}>
        <ThemedView style={styles.modalFill}>
          <SafeAreaView style={styles.modalSafeArea} edges={['top', 'bottom']}>
            <View style={styles.modalHeader}>
              <ThemedText type="title">{title}</ThemedText>
              <PressableScale
                accessibilityRole="button"
                onPress={close}
                scaleTo={0.94}
                style={[styles.closeButton, { backgroundColor: theme.backgroundElement, borderColor: theme.border }]}>
                <ThemedText type="smallBold" themeColor="accent">
                  {closeLabel}
                </ThemedText>
              </PressableScale>
            </View>

            <View style={[styles.searchWrap, { backgroundColor: theme.backgroundElement, borderColor: theme.border }]}>
              <SymbolView
                name="magnifyingglass"
                size={16}
                weight="medium"
                tintColor={theme.textTertiary}
                fallback={<ThemedText themeColor="textTertiary">⌕</ThemedText>}
              />
              <TextInput
                autoCapitalize="none"
                autoCorrect={false}
                onChangeText={setQuery}
                placeholder={searchPlaceholder}
                placeholderTextColor={theme.textTertiary}
                style={[styles.searchInput, { color: theme.text }]}
                value={query}
              />
            </View>

            <FlatList
              contentContainerStyle={styles.listContent}
              data={filtered}
              keyboardShouldPersistTaps="handled"
              keyExtractor={(item) => item.code}
              renderItem={({ item }) => {
                const selected = item.code === selectedCountryCode;

                return (
                  <Pressable
                    onPress={() => {
                      onSelect(item.code);
                      close();
                    }}>
                    {({ pressed }) => (
                      <ThemedView
                        type={selected ? 'accentSoft' : 'backgroundElement'}
                        style={[
                          styles.listItem,
                          {
                            borderColor: selected ? theme.accent : theme.border,
                            opacity: pressed ? 0.7 : 1,
                          },
                        ]}>
                        <View style={styles.listCopyRow}>
                          <ThemedText style={styles.flagText}>{getFlagEmoji(item.code)}</ThemedText>
                          <View style={styles.listInlineCopy}>
                            <ThemedText type="smallBold">{item.code}</ThemedText>
                            <ThemedText themeColor="textSecondary" numberOfLines={1}>
                              {item.name}
                            </ThemedText>
                          </View>
                        </View>
                        {selected ? (
                          <SymbolView
                            name="checkmark.circle.fill"
                            size={22}
                            tintColor={theme.accent}
                            fallback={<ThemedText themeColor="accent" type="smallBold">✓</ThemedText>}
                          />
                        ) : null}
                      </ThemedView>
                    )}
                  </Pressable>
                );
              }}
            />
          </SafeAreaView>
        </ThemedView>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  trigger: {
    alignItems: 'center',
    borderRadius: Radius.md,
    borderWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.three,
  },
  triggerCopy: {
    alignItems: 'center',
    flex: 1,
    flexDirection: 'row',
    gap: Spacing.three,
  },
  triggerLabelRow: {
    alignItems: 'center',
    flexDirection: 'row',
    flexShrink: 1,
    gap: Spacing.two,
  },
  modalFill: {
    flex: 1,
  },
  modalSafeArea: {
    flex: 1,
  },
  modalHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.three,
    paddingBottom: Spacing.two,
  },
  closeButton: {
    borderRadius: Radius.pill,
    borderWidth: 1,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
  },
  searchWrap: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: Spacing.two,
    marginHorizontal: Spacing.four,
    marginBottom: Spacing.two,
    borderRadius: Radius.md,
    borderWidth: 1,
    paddingHorizontal: Spacing.three,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    paddingVertical: Spacing.three,
  },
  listContent: {
    gap: Spacing.two,
    paddingHorizontal: Spacing.four,
    paddingBottom: Spacing.five,
    paddingTop: Spacing.one,
  },
  listItem: {
    alignItems: 'center',
    borderRadius: Radius.md,
    borderWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.three,
  },
  listCopyRow: {
    alignItems: 'center',
    flex: 1,
    flexDirection: 'row',
    gap: Spacing.three,
  },
  listInlineCopy: {
    alignItems: 'center',
    flex: 1,
    flexDirection: 'row',
    flexShrink: 1,
    gap: Spacing.two,
  },
  flagText: {
    fontSize: 26,
  },
});
