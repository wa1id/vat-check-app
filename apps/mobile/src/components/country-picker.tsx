import { useState } from 'react';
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
            <View>
              <ThemedText type="smallBold">{selectedCountryCode}</ThemedText>
              <ThemedText>{getCountryName(selectedCountryCode)}</ThemedText>
            </View>
            <ThemedText themeColor="textSecondary">v</ThemedText>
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
                      <View style={styles.listCopy}>
                        <ThemedText type="smallBold">{item.code}</ThemedText>
                        <ThemedText>{item.name}</ThemedText>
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
  listCopy: {
    gap: Spacing.one,
  },
});
