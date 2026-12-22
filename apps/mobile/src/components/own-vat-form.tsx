import { useState } from 'react';
import { Keyboard, StyleSheet, TextInput, View } from 'react-native';

import { formatVatNumber, getVatExampleBody } from '@vat-check/shared';

import { Icon } from '@/components/icon';
import { PressableScale } from '@/components/pressable-scale';
import { ThemedText } from '@/components/themed-text';
import { Fonts, Radius, Spacing } from '@/constants/theme';
import { useRequester } from '@/context/requester-context';
import { getCountryCodeForRegion, useI18n } from '@/lib/i18n';
import { useTheme } from '@/hooks/use-theme';

/** Settings block for the number VIES needs before it hands out proof of a check. */
export function OwnVatForm() {
  const theme = useTheme();
  const { proof, regionCode } = useI18n();
  const { removeRequester, requesterVatNumber, saveRequester } = useRequester();
  const [input, setInput] = useState('');
  const [isInvalid, setIsInvalid] = useState(false);

  const exampleCountry = getCountryCodeForRegion(regionCode);
  const example = formatVatNumber(exampleCountry, getVatExampleBody(exampleCountry));

  async function handleSave() {
    const saved = await saveRequester(input);

    setIsInvalid(!saved);

    if (saved) {
      Keyboard.dismiss();
      setInput('');
    }
  }

  return (
    <View style={styles.container}>
      <ThemedText type="small" themeColor="textSecondary">
        {proof.ownVatBody}
      </ThemedText>

      {requesterVatNumber ? (
        <View style={[styles.savedRow, { borderColor: theme.border }]}>
          <Icon name="check" size={16} themeColor="success" />
          <ThemedText style={[styles.savedNumber, { color: theme.text }]}>{requesterVatNumber}</ThemedText>
          <PressableScale
            accessibilityRole="button"
            hitSlop={12}
            onPress={() => void removeRequester()}
            scaleTo={0.94}>
            <ThemedText type="smallBold" themeColor="danger">
              {proof.ownVatRemove}
            </ThemedText>
          </PressableScale>
        </View>
      ) : (
        <>
          <View style={styles.inputRow}>
            <TextInput
              accessibilityLabel={proof.ownVatTitle}
              autoCapitalize="characters"
              autoCorrect={false}
              onChangeText={(value) => {
                setInput(value.toUpperCase());
                setIsInvalid(false);
              }}
              onSubmitEditing={() => void handleSave()}
              placeholder={example}
              placeholderTextColor={theme.textTertiary}
              returnKeyType="done"
              style={[
                styles.input,
                {
                  backgroundColor: theme.backgroundElement,
                  borderColor: isInvalid ? theme.danger : theme.borderStrong,
                  color: theme.text,
                },
              ]}
              value={input}
            />
            <PressableScale
              accessibilityRole="button"
              disabled={!input.trim()}
              onPress={() => void handleSave()}
              style={[styles.saveButton, { backgroundColor: theme.accent }]}>
              <ThemedText style={[styles.saveText, { color: theme.onAccent }]}>{proof.ownVatSave}</ThemedText>
            </PressableScale>
          </View>
          {isInvalid ? (
            <ThemedText type="small" themeColor="danger">
              {proof.ownVatInvalid.replace('{example}', example)}
            </ThemedText>
          ) : null}
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: Spacing.three,
    paddingVertical: Spacing.two,
  },
  savedRow: {
    alignItems: 'center',
    borderRadius: Radius.md,
    borderWidth: 1,
    flexDirection: 'row',
    gap: Spacing.two,
    paddingHorizontal: Spacing.three,
    paddingVertical: 12,
  },
  savedNumber: {
    flex: 1,
    fontFamily: Fonts.mono,
    fontSize: 16,
  },
  inputRow: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
  input: {
    borderRadius: Radius.md,
    borderWidth: 1,
    flex: 1,
    fontFamily: Fonts.mono,
    fontSize: 16,
    minWidth: 0,
    paddingHorizontal: Spacing.three,
    paddingVertical: 12,
  },
  saveButton: {
    alignItems: 'center',
    borderRadius: Radius.sm,
    justifyContent: 'center',
    paddingHorizontal: Spacing.four,
  },
  saveText: {
    fontFamily: Fonts.display,
    fontSize: 15,
  },
});
