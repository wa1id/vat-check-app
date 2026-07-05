import { useMemo, useState } from 'react';
import { FlatList, Modal, Pressable, StyleSheet, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { EU_COUNTRIES, getCountryName } from '@vat-check/shared';

import { Icon } from '@/components/icon';
import { PressableScale } from '@/components/pressable-scale';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Fonts, Radius, Spacing } from '@/constants/theme';
import { getFlagEmoji } from '@/lib/flags';
import { useTheme } from '@/hooks/use-theme';

type CountryPickerProps = {
  closeLabel: string;
  onSelect: (countryCode: string) => void;
  searchPlaceholder?: string;
  selectedCountryCode: string;
  title: string;
};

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
        accessibilityLabel={getCountryName(selectedCountryCode)}
        accessibilityRole="button"
        onPress={() => setOpen(true)}
        scaleTo={0.96}
        style={[styles.plateTrigger, { backgroundColor: theme.accent }]}>
        <ThemedText style={styles.plateFlag}>{getFlagEmoji(selectedCountryCode)}</ThemedText>
        <ThemedText style={[styles.plateCode, { color: theme.onAccent }]}>
          {selectedCountryCode}
        </ThemedText>
        <Icon name="chevron-down" size={12} color={theme.onAccent} />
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
              <Icon name="search" size={16} themeColor="textTertiary" />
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
                        {selected ? <Icon name="check-circle" size={20} themeColor="accent" /> : null}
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
  plateTrigger: {
    alignItems: 'center',
    alignSelf: 'stretch',
    gap: 2,
    justifyContent: 'center',
    minWidth: 64,
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.two,
  },
  plateFlag: {
    fontSize: 18,
    lineHeight: 22,
  },
  plateCode: {
    fontFamily: Fonts.monoBold,
    fontSize: 15,
    letterSpacing: 1,
    lineHeight: 18,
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
