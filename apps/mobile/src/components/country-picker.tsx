import { useState } from 'react';
import { SymbolView } from 'expo-symbols';
import { FlatList, Modal, Pressable, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { EU_COUNTRIES, getCountryName } from '@vat-check/shared';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type CountryPickerProps = {
  closeLabel: string;
  onSelect: (countryCode: string) => void;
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
  selectedCountryCode,
  title,
}: CountryPickerProps) {
  const theme = useTheme();
  const [open, setOpen] = useState(false);

  return (
    <>
      <Pressable onPress={() => setOpen(true)}>
        {({ pressed }) => (
          <ThemedView
            type="backgroundSelected"
            style={[
              styles.trigger,
              {
                borderColor: theme.border,
                opacity: pressed ? 0.85 : 1,
              },
            ]}>
              <View style={styles.triggerCopy}>
                <ThemedText style={styles.flagText}>{getFlagEmoji(selectedCountryCode)}</ThemedText>
                <View style={styles.triggerLabelRow}>
                  <ThemedText type="smallBold">{selectedCountryCode}</ThemedText>
                  <ThemedText themeColor="textSecondary">{getCountryName(selectedCountryCode)}</ThemedText>
                </View>
              </View>
            <SymbolView
              name={{ ios: 'chevron.down', android: 'keyboard_arrow_down', web: 'keyboard_arrow_down' }}
              size={18}
              weight="medium"
              tintColor={theme.textSecondary}
            />
          </ThemedView>
        )}
      </Pressable>

      <Modal animationType="slide" presentationStyle="pageSheet" visible={open}>
        <SafeAreaView style={[styles.modalSafeArea, { backgroundColor: theme.background }]}>
          <View style={styles.modalHeader}>
            <ThemedText type="subtitle">{title}</ThemedText>
            <Pressable onPress={() => setOpen(false)}>
              {({ pressed }) => (
                <ThemedView
                  type="backgroundElement"
                  style={[
                    styles.closeButton,
                    {
                      borderColor: theme.border,
                      opacity: pressed ? 0.8 : 1,
                    },
                  ]}>
                  <ThemedText type="smallBold">{closeLabel}</ThemedText>
                </ThemedView>
              )}
            </Pressable>
          </View>

          <FlatList
            contentContainerStyle={styles.listContent}
            data={EU_COUNTRIES}
            keyExtractor={(item) => item.code}
            renderItem={({ item }) => {
              const selected = item.code === selectedCountryCode;

              return (
                <Pressable
                  onPress={() => {
                    onSelect(item.code);
                    setOpen(false);
                  }}>
                  {({ pressed }) => (
                    <ThemedView
                      type={selected ? 'backgroundSelected' : 'backgroundElement'}
                      style={[
                        styles.listItem,
                        {
                          borderColor: selected ? theme.accent : theme.border,
                          opacity: pressed ? 0.85 : 1,
                        },
                      ]}>
                      <View style={styles.listCopyRow}>
                        <ThemedText style={styles.flagText}>{getFlagEmoji(item.code)}</ThemedText>
                        <View style={styles.listInlineCopy}>
                          <ThemedText type="smallBold">{item.code}</ThemedText>
                          <ThemedText themeColor="textSecondary">{item.name}</ThemedText>
                        </View>
                      </View>
                      <ThemedText style={{ color: selected ? theme.accent : theme.textSecondary }} type="smallBold">
                        {selected ? item.code : ''}
                      </ThemedText>
                    </ThemedView>
                  )}
                </Pressable>
              );
            }}
          />
        </SafeAreaView>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  trigger: {
    alignItems: 'center',
    borderRadius: Spacing.three,
    borderWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.three,
  },
  triggerCopy: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: Spacing.three,
  },
  triggerLabelRow: {
    alignItems: 'center',
    flexDirection: 'row',
    flexShrink: 1,
    gap: Spacing.two,
  },
  modalSafeArea: {
    flex: 1,
  },
  modalHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.three,
  },
  closeButton: {
    borderRadius: Spacing.three,
    borderWidth: 1,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
  },
  listContent: {
    gap: Spacing.two,
    padding: Spacing.four,
  },
  listItem: {
    alignItems: 'center',
    borderRadius: Spacing.three,
    borderWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.three,
  },
  listCopyRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: Spacing.three,
  },
  listInlineCopy: {
    alignItems: 'center',
    flexDirection: 'row',
    flexShrink: 1,
    gap: Spacing.two,
  },
  flagText: {
    fontSize: 24,
  },
});
